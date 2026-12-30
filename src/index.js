/**
 * Unmisso: the Worker behind unmisso.com.
 *
 * It does five things:
 * 1. Redirects visitors of the www variant and other connected domains to
 *    https://unmisso.com, keeping the path. Visitors without a secure
 *    connection (http) go there too.
 * 2. Redirects the short link from the text message (unmisso.com/slug) to that
 *    business owner's WhatsApp.
 * 3. Fills in the status page (status.js).
 * 4. Serves the pages per audience, unmisso.com/voor/... (audience-page.js).
 * 5. Leaves everything else to the files in the public folder.
 */

import { findAudience, homePage, sitemap } from './audience-page.js';
import { statusPage } from './status.js';

const MAIN_DOMAIN = 'unmisso.com';

/**
 * Finds the WhatsApp link for a path like /jansen, or returns null.
 *
 * The number is never in this code: the repository is public. It comes from the
 * database, through the internal connection LINKS. If the slug is not in there,
 * the old Cloudflare secret still counts: /jansen-bouw belongs to LINK_JANSEN_BOUW.
 */
async function whatsappLink(path, env) {
  const slug = path.match(/^\/([a-z0-9-]{1,40})\/?$/i)?.[1];
  if (!slug) return null;

  let value = null;
  try {
    value = await env.LINKS.whatsapp(slug.toLowerCase());
  } catch (error) {
    // Database trouble: the rest of the site has to keep working.
    console.error('Link lookup failed: ' + error.message);
  }
  value ??= env['LINK_' + slug.toUpperCase().replaceAll('-', '_')];
  if (typeof value !== 'string') return null;

  // 06 12345678 and +31 6 12345678 both become 31612345678.
  const number = value.replace(/\D/g, '').replace(/^0(?=[1-9])/, '31');
  return /^[1-9]\d{7,14}$/.test(number) ? 'https://wa.me/' + number : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Test addresses (workers.dev, localhost) are left alone.
    const host = url.hostname.toLowerCase();
    const isTest = host.endsWith('.workers.dev') || host === 'localhost' || host === '127.0.0.1';
    if (!isTest && (host !== MAIN_DOMAIN || url.protocol === 'http:')) {
      return Response.redirect('https://' + MAIN_DOMAIN + url.pathname + url.search, 301);
    }

    if (url.pathname === '/status') return statusPage(request, env);
    if (url.pathname === '/sitemap.xml') return sitemap(request, env);

    if (url.pathname === '/') return homePage(request, env);
    const audience = findAudience(url.pathname);
    if (audience) return homePage(request, env, audience);
    // The list of audiences is in the footer of the home page.
    if (/^\/voor\/?$/.test(url.pathname)) return Response.redirect(new URL('/#voor-wie', url).href, 302);

    const link = await whatsappLink(url.pathname, env);
    if (link) {
      // Temporary (302) and not cached, so a new number works right away.
      return new Response(null, {
        status: 302,
        headers: { Location: link, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
