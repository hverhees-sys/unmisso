/**
 * Serves unmisso.com/voor/<key>: public/index.html with the texts from audiences.js.
 *
 * The replaceable texts carry a data-text attribute in index.html. The home page
 * itself passes here too, for the links to all audiences in its footer.
 */
import { AUDIENCES } from './audiences.js';

const PREFIX = '/voor/';
const SITE = 'https://unmisso.com';

// The prepared WhatsApp messages on the home page start with this.
const GREETING = encodeURIComponent('Hoi Unmisso, ik wil');

const euros = (amount) => amount.toLocaleString('nl-NL');

const escape = (value) => value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const capital = (value) => value[0].toUpperCase() + value.slice(1);

/** A column in the footer for every group of audiences. */
const footerColumns = Object.entries(Object.groupBy(Object.entries(AUDIENCES), ([, { group }]) => group))
  .map(([group, audiences], i) => `<nav aria-labelledby="footer-group-${i}"><h2 id="footer-group-${i}">${escape(group)}</h2>${
    audiences.map(([key, { plural }]) => `<a href="${PREFIX}${key}">${escape(capital(plural))}</a>`).join('')}</nav>`)
  .join('');

/** Example texts for voicemail and WhatsApp, with what Unmisso does instead. */
function examples({ plural, voicemail, autoReply }) {
  const card = (title, example, note) => `<div class="reveal" style="background: #FFFFFF; border-radius: 20px; padding: 28px">
<h3 style="margin: 0 0 14px; font-size: 24px; font-weight: 700; line-height: 1.2; letter-spacing: -0.015em">${title}</h3>
<blockquote style="margin: 0; border-left: 4px solid #FF5630; padding-left: 18px">${escape(example)}</blockquote>
<p style="margin: 18px 0 0; font-size: 16px; color: #5E4F4A">${note}</p>
</div>`;
  return `<section id="voorbeelden" style="background: #FFEFEA">
<div style="max-width: 1152px; margin: 0 auto; padding: clamp(72px, 9vw, 120px) clamp(24px, 5vw, 64px)">
<h2 class="reveal" style="margin: 0; max-width: 17em; font-size: clamp(32px, 4vw, 50px); font-weight: 700; line-height: 1.08; letter-spacing: -0.03em; text-wrap: balance">Voorbeeldteksten voor ${escape(plural)}</h2>
<p class="reveal" style="margin: 20px 0 0; max-width: 34em; font-size: 20px; color: #5E4F4A">Nog geen Unmisso? Gebruik deze teksten gerust voor je voicemail en je WhatsApp.</p>
<div style="margin-top: 48px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr)); gap: 24px">
${card('Voicemail inspreken', voicemail, 'Je beller moet dit wel afluisteren en daarna zelf iets doen. Met Unmisso hoef je niets in te spreken: je beller krijgt automatisch een sms met een link naar jouw WhatsApp.')}
${card('WhatsApp automatisch antwoord', autoReply, 'Dit stel je in met de WhatsApp Business-app, als afwezigheidsbericht. Je klant krijgt het pas na een appje. Unmisso zorgt dat ook iemand die belt bij je WhatsApp uitkomt.')}
</div>
</div>
</section>

`;
}

/** Looks the same as the questions in index.html. */
const extraQuestion = (question, answer) =>
  `<details open name="question" style="border-top: 1px solid #D9CFCB"><summary style="display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 18px 0; cursor: pointer; font-size: 20px; font-weight: 700; line-height: 1.3"><span>${escape(question)}</span><svg class="plus" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style="flex: none"><path d="M10 2 V18 M2 10 H18" stroke="#1C1310" stroke-width="2.5"></path></svg></summary><p style="margin: 0; padding: 0 40px 22px 0; color: #5E4F4A">${escape(answer)}</p></details>`;

/** The page for a path like /voor/loodgieter, or null if there is none. */
export function findAudience(path) {
  if (!path.startsWith(PREFIX)) return null;
  const key = path.slice(PREFIX.length).replace(/\/$/, '');
  return Object.hasOwn(AUDIENCES, key) ? { key, ...AUDIENCES[key] } : null;
}

/** The home page, or the page of one audience. */
export async function homePage(request, env, audience = null) {
  const page = await env.ASSETS.fetch(new Request(new URL('/', request.url), { method: request.method }));
  if (page.status !== 200) return page;

  const headers = new Headers(page.headers);
  headers.delete('ETag'); // Belongs to the file, not to what we make of it.
  const rewriter = new HTMLRewriter()
    .on('#footer-contact', { element: (el) => { el.before(footerColumns, { html: true }); } });
  if (audience) fillIn(rewriter, audience);
  return rewriter.transform(new Response(page.body, { status: 200, headers }));
}

function fillIn(rewriter, audience) {
  const address = SITE + PREFIX + audience.key;
  const text = (value) => ({ element: (el) => { el.setInnerContent(value); } });
  const attribute = (name, value) => ({ element: (el) => { el.setAttribute(name, value); } });

  rewriter
    .on('title', text(`Sms bij gemiste oproep voor ${audience.plural} | Unmisso`))
    .on('meta[name="description"], meta[property="og:description"]', attribute('content', audience.description))
    .on('meta[property="og:title"]', attribute('content', audience.heading.join(' ')))
    .on('meta[property="og:url"]', attribute('content', address))
    .on('link[rel="canonical"]', attribute('href', address))
    .on('[data-text]', {
      element(el) {
        const name = el.getAttribute('data-text');
        if (name === 'heading') {
          const [first, second] = audience.heading;
          el.setInnerContent(first);
          el.append('<br>', { html: true });
          el.append(second);
        } else {
          el.setInnerContent(name === 'link' ? 'unmisso.com/' + audience.link : audience[name]);
        }
      },
    })
    .on('#appje', { element: (el) => { el.before(examples(audience), { html: true }); } })
    .on('[data-first-question]', {
      element(el) {
        const [question, answer] = audience.faq;
        el.before(
          extraQuestion(question, answer),
          { html: true },
        );
        el.removeAttribute('open');
      },
    });

  if (audience.amounts) {
    let i = 0;
    const [, [, preselected]] = audience.amounts;
    rewriter
      .on('.choice', {
        element(el) {
          const [label, amount] = audience.amounts[i++];
          el.setAttribute('data-amount', String(amount));
          el.setInnerContent(`<span style="display: block; font-size: clamp(13px, 1.2vw, 15px); font-weight: 500">${escape(label)}</span>€&nbsp;${euros(amount)}`, { html: true });
        },
      })
      .on('#amount', attribute('value', euros(preselected)))
      .on('#at-stake', text(euros(preselected * 8)));
  }
  if (audience.iAm) {
    const greeting = encodeURIComponent(`Hoi Unmisso, ${audience.iAm} en wil`);
    rewriter.on('a[href^="https://wa.me/"]', {
      element: (el) => { el.setAttribute('href', el.getAttribute('href').replace(GREETING, greeting)); },
    });
  }
}

/** The sitemap, with the audience pages added. */
export async function sitemap(request, env) {
  const file = await env.ASSETS.fetch(new Request(request.url));
  if (file.status !== 200) return file;
  const urls = Object.keys(AUDIENCES).map((key) => `  <url><loc>${SITE}${PREFIX}${key}</loc></url>\n`).join('');
  const headers = new Headers(file.headers);
  headers.delete('ETag');
  return new Response((await file.text()).replace('</urlset>', urls + '</urlset>'), { headers });
}
