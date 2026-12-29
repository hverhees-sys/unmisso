/**
 * Unmisso: de Worker achter unmisso.com.
 *
 * Doet drie dingen:
 * 1. Stuurt bezoekers van de www-variant en andere gekoppelde domeinen door
 *    naar https://unmisso.com, met het pad erbij. Bezoekers zonder
 *    beveiligde verbinding (http) gaan daar ook heen.
 * 2. Stuurt de korte link uit de sms (unmisso.com/naam) door naar de WhatsApp
 *    van die ondernemer.
 * 3. Laat al het andere over aan de bestanden in de map public.
 */

const HOOFDDOMEIN = 'unmisso.com';

/**
 * Zoekt de WhatsApp-link bij een pad als /jansen, of geeft null.
 *
 * Het nummer staat nooit in deze code: de repository is openbaar. Het komt uit
 * de database, via de interne koppeling LINKS. Staat de naam daar niet in, dan
 * telt het oude geheim in Cloudflare nog: /jansen-bouw hoort bij LINK_JANSEN_BOUW.
 */
async function whatsappLink(pad, env) {
  const naam = pad.match(/^\/([a-z0-9-]{1,40})\/?$/i)?.[1];
  if (!naam) return null;

  let waarde = null;
  try {
    waarde = await env.LINKS.whatsapp(naam.toLowerCase());
  } catch (fout) {
    // Storing in de database: de rest van de site moet blijven werken.
    console.error('Link niet opgezocht: ' + fout.message);
  }
  waarde ??= env['LINK_' + naam.toUpperCase().replaceAll('-', '_')];
  if (typeof waarde !== 'string') return null;

  // 06 12345678 en +31 6 12345678 worden allebei 31612345678.
  const nummer = waarde.replace(/\D/g, '').replace(/^0(?=[1-9])/, '31');
  return /^[1-9]\d{7,14}$/.test(nummer) ? 'https://wa.me/' + nummer : null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Testadressen (workers.dev, localhost) blijven staan.
    const host = url.hostname.toLowerCase();
    const isTest = host.endsWith('.workers.dev') || host === 'localhost' || host === '127.0.0.1';
    if (!isTest && (host !== HOOFDDOMEIN || url.protocol === 'http:')) {
      return Response.redirect('https://' + HOOFDDOMEIN + url.pathname + url.search, 301);
    }

    const link = await whatsappLink(url.pathname, env);
    if (link) {
      // Tijdelijk (302) en niet bewaren, zodat een nieuw nummer meteen werkt.
      return new Response(null, {
        status: 302,
        headers: { Location: link, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
