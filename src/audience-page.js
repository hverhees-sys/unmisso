/**
 * Serves unmisso.com/voor/<key>: public/index.html with the texts from audiences.js.
 *
 * The replaceable texts carry a data-text attribute in index.html.
 */
import { AUDIENCES } from './audiences.js';

const PREFIX = '/voor/';
const SITE = 'https://unmisso.com';

// The prepared WhatsApp messages on the home page start with this.
const GREETING = encodeURIComponent('Hoi Unmisso, ik wil');

const euros = (amount) => amount.toLocaleString('nl-NL');

/** Looks the same as the questions in index.html. */
const extraQuestion = (question, answer) =>
  `<details open name="question" style="border-top: 1px solid #D9CFCB"><summary style="display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 18px 0; cursor: pointer; font-size: 20px; font-weight: 700; line-height: 1.3"><span>${question}</span><svg class="plus" aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style="flex: none"><path d="M10 2 V18 M2 10 H18" stroke="#1C1310" stroke-width="2.5"></path></svg></summary><p style="margin: 0; padding: 0 40px 22px 0; color: #5E4F4A">${answer}</p></details>`;

/** The page for a path like /voor/loodgieter, or null if there is none. */
export function findAudience(path) {
  if (!path.startsWith(PREFIX)) return null;
  const key = path.slice(PREFIX.length).replace(/\/$/, '');
  return Object.hasOwn(AUDIENCES, key) ? { key, ...AUDIENCES[key] } : null;
}

export async function audiencePage(audience, request, env) {
  const page = await env.ASSETS.fetch(new Request(new URL('/', request.url)));
  if (page.status !== 200) return page;

  const address = SITE + PREFIX + audience.key;
  const text = (value) => ({ element: (el) => { el.setInnerContent(value); } });
  const attribute = (name, value) => ({ element: (el) => { el.setAttribute(name, value); } });

  const headers = new Headers(page.headers);
  headers.delete('ETag'); // Belongs to the home page.

  const rewriter = new HTMLRewriter()
    .on('title', text(audience.title))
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
          el.setInnerContent(`<span style="display: block; font-size: clamp(13px, 1.2vw, 15px); font-weight: 500">${label}</span>€&nbsp;${euros(amount)}`, { html: true });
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
  return rewriter.transform(new Response(page.body, { status: 200, headers }));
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
