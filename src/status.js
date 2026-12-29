/**
 * The status page: unmisso.com/status.
 *
 * Fills public/status.html with the state of the four things customers notice.
 * Calls, texts and invoices come from the public status pages of CM.com and
 * Moneybird. The links are tested here, against our own database.
 */

const CM_URL = 'https://status.cm.com/api/v2/components.json';
const MONEYBIRD_URL = 'https://status.moneybird.com/api/v1/components';

// The parts that Unmisso uses, named as on status.cm.com and status.moneybird.com.
const CM_CALLS = ['Voice Platform - The Netherlands', "Voice API's"];
const CM_TEXTS = ['Business Messaging API', 'SMS - High Priority', 'SMS - Regular'];
const MONEYBIRD_APP = 'Moneybird applicatie';

// From best to worst: a service is as good as its worst part.
const STATES = ['works', 'unknown', 'maintenance', 'degraded', 'down'];
const LABELS = { works: 'Werkt', unknown: 'Onbekend', maintenance: 'Onderhoud', degraded: 'Werkt deels', down: 'Storing' };

// The heading and the line below it, for the worst state of what a caller notices.
const REASSURANCE = 'Je eigen telefoon werkt gewoon. Je hoeft niets te doen.';
const SUMMARIES = {
  works: ['Alles werkt', 'Je gemiste oproepen worden opgevangen.'],
  unknown: ['We kunnen nu niet alles controleren', 'Dat betekent niet dat er iets stuk is.'],
  maintenance: ['Er is onderhoud', REASSURANCE],
  degraded: ['Niet alles werkt goed', REASSURANCE],
  down: ['Er is een storing', REASSURANCE],
};
// If only the invoices have trouble, the customer's callers do not notice.
const ONLY_INVOICES = ['Je oproepen en sms’jes werken', 'Alleen bij de facturen is er iets aan de hand.'];

// What the customer notices during trouble. If all is well, the text in status.html stays.
const TROUBLE = {
  calls: 'Bellers horen de melding misschien niet en krijgen dan ook geen sms.',
  texts: 'Een sms kan later aankomen of wegblijven.',
  links: 'De link in de sms opent je WhatsApp misschien niet.',
  invoices: 'Je factuur of betaling kan later verwerkt worden.',
};
const NOT_CHECKED = 'Dit konden we net niet controleren.';

const CM_STATES = {
  operational: 'works',
  under_maintenance: 'maintenance',
  degraded_performance: 'degraded',
  partial_outage: 'degraded',
  major_outage: 'down',
};
const MONEYBIRD_STATES = { operational: 'works', 'under-maintenance': 'maintenance', degraded: 'degraded' };

const worst = (states) => states.reduce((a, b) => (STATES.indexOf(b) > STATES.indexOf(a) ? b : a), 'works');

/** Keeps a good answer for a minute, so many visitors together cause one request. */
async function getJson(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(4000),
    cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '300-599': 0 } },
  });
  if (!response.ok) throw new Error(`${url} gave ${response.status}`);
  return response.json();
}

/** If a check fails we do not know the state, so we never claim that it works. */
async function attempt(check, fallback) {
  try {
    return await check();
  } catch (error) {
    console.error('Status check failed: ' + error.message);
    return fallback;
  }
}

async function cmStates() {
  const { components } = await getJson(CM_URL);
  const stateOf = (name) => CM_STATES[components.find((c) => c.name.trim() === name)?.status] ?? 'unknown';
  return { calls: worst(CM_CALLS.map(stateOf)), texts: worst(CM_TEXTS.map(stateOf)) };
}

async function moneybirdState() {
  const { components } = await getJson(MONEYBIRD_URL);
  return MONEYBIRD_STATES[components.find((c) => c.name.trim() === MONEYBIRD_APP)?.state] ?? 'unknown';
}

function summary({ invoices, ...service }) {
  const state = worst(Object.values(service));
  if (state !== 'works') return SUMMARIES[state];
  if (invoices === 'works') return SUMMARIES.works;
  return invoices === 'unknown' ? SUMMARIES.unknown : ONLY_INVOICES;
}

async function linksState(env) {
  await env.LINKS.whatsapp('status'); // Throws if the database does not answer.
  return 'works';
}

export async function statusPage(request, env) {
  const page = await env.ASSETS.fetch(request);
  if (page.status !== 200) return page;

  const [cm, links, invoices] = await Promise.all([
    attempt(cmStates, { calls: 'unknown', texts: 'unknown' }),
    attempt(() => linksState(env), 'down'),
    attempt(moneybirdState, 'unknown'),
  ]);
  const states = { ...cm, links, invoices };
  const [heading, intro] = summary(states);
  const time = new Date().toLocaleTimeString('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' });

  const headers = new Headers(page.headers);
  headers.set('Cache-Control', 'no-store');
  headers.delete('ETag');
  return new HTMLRewriter()
    .on('#summary', { element: (el) => { el.setInnerContent(heading); } })
    .on('#intro', { element: (el) => { el.setInnerContent(intro); } })
    .on('#checked', { element: (el) => { el.setInnerContent(`Gecontroleerd om ${time} uur.`); } })
    .on('[data-service]', {
      element(el) {
        const state = states[el.getAttribute('data-service')];
        el.setAttribute('class', state);
        el.setInnerContent(LABELS[state]);
      },
    })
    .on('[data-note]', {
      element(el) {
        const service = el.getAttribute('data-note');
        if (states[service] === 'unknown') el.setInnerContent(NOT_CHECKED);
        else if (states[service] !== 'works') el.setInnerContent(TROUBLE[service]);
      },
    })
    .transform(new Response(page.body, { status: 200, headers }));
}
