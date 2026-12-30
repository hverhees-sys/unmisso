# Unmisso website

The Unmisso website. Everything in the `public` folder goes live on https://unmisso.com. The texts on the site are Dutch, because customers read them.

## How it works

- The site is one page: `public/index.html`. There are also `instellen.html` (see Setup page), `voorwaarden.html` (terms and data processing agreement), `privacy.html`, `status.html` (see Status page) and `404.html`.
- The site runs on Cloudflare as the Worker `unmisso`. There is no build step: the `public` folder is deployed as it is.
- `src/index.js` looks at every visit first and redirects www, other domains and insecure visits (http) to https://unmisso.com.
- `wrangler.jsonc` tells Cloudflare which folder the site is. The name in that file must stay equal to the name of the Worker.
- This repository is connected to the Worker in Cloudflare (Settings, Builds), so every change on the `main` branch goes live automatically.

## Short links for the text message

`unmisso.com/jansen` redirects to that business owner's WhatsApp. The numbers are in the Unmisso database, not here. The Worker `unmisso-core` looks them up.

- Old links stored as a secret in Cloudflare (`LINK_JANSEN`) keep working as long as the slug is not in the database.
- Never put numbers in this repository, because it is public.

## Signing up temporarily goes by WhatsApp

- **14 dagen gratis proberen** (three links) opens WhatsApp to the Unmisso business number, with lines for company name, email address, phone number and provider.
- **App ons** and **Stuur ons een appje** open the same chat with a short question.
- **Vraag? App ons** is the button at the bottom right of every page, except the setup page. On the home page it appears after scrolling past the orange block (`site.js`). It is a plain link, not a chatbot. A new public page needs the same `.chat` link and style.
- The number is in the `wa.me` links on every page, in the visible text of `index.html`, `voorwaarden.html` and `privacy.html`, and in `scripts/check.mjs` as the only real mobile number that may be public. If it changes, change it everywhere.
- The email address stays in the footer and in `privacy.html`, for people without WhatsApp and because Dutch law (article 3:15d BW) names an email address among the contact details. For the same reason the company address stays in `privacy.html` and `voorwaarden.html`; the footer only shows the KvK number.
- The site stores nothing. When a real form is added, also update `privacy.html` and the `Content-Security-Policy` line in `public/_headers`.
- The design of the real sign-up steps (number, company, switching on, test call, payment) is on the Claude canvas "Unmisso website".

## Sign-up and cancellation

- `aanmelden.html` and `opzeggen.html` talk to the core (`core.unmisso.com`), which is in the private repository. `public/core.js` and `public/fields.js` hold what they share. `public/link.js` suggests a free link while someone fills in the form. Visitors see and type 06; the core stores 316.
- `unmisso.com/aanmelden?via=jansen` remembers who referred the customer.
- **Before it opens:** the core has to be connected to Moneybird and invoices have to match the terms in `voorwaarden.html`. Only then point **14 dagen gratis proberen** to `/aanmelden`.
- **Offer:** 14 days free with at most 20 texts, then € 9,99 per month and € 0,49 per text, cancel monthly. The numbers are in `index.html` (price block, questions, sample chat), `voorwaarden.html` (articles 4 and 6) and `aanmelden.html`. Change them together with the core.

## Setup page

`unmisso.com/instellen` explains how a customer turns on Unmisso. The home page does not link to it and search engines skip it (`noindex`).

- Send each customer a personal link with their own 085 number after the `#`: `unmisso.com/instellen#0851234567`. The codes are then ready to copy (`setup.js`). The part after `#` never reaches the server.
- Step 2 shows a drawn phone that copies, pastes and calls the code. It is HTML and CSS in the page, not a video, so it shows the customer's own number.
- Only the code for no answer (61) is needed. Busy (67) and no coverage (62) are recommended but optional.
- The codes use the number with a `0`, because the plus sign confused people. Mobile networks accept that format from any location ([3GPP TS 22.082](https://www.3gpp.org/DynaReport/22082.htm)).
- The page names no providers and assumes the standard codes work everywhere (Haske, 29 December 2026). If a customer gets an error, [KPN](https://www.kpn.com/service/ugs/doorschakelen-mobiel) and [Simyo](https://www.simyo.nl/klantenservice/vragen/hoe-werkt-doorschakelen-2490) list a 4G/5G version: `*61*0851234567`, without `#` at the end.
- No customer may get the short link `instellen`, because it would replace this page.

## Status page

`unmisso.com/status` shows whether Unmisso works. A small link in the footer of the home page points to it. `src/status.js` fills it in on every visit; there is nothing to maintain by hand.

- **Calls** and **texts** come from [status.cm.com](https://status.cm.com), and **invoices** from [status.moneybird.com](https://status.moneybird.com), only the parts we use. If one of them renames a part, the page shows "Onbekend"; then change the name in `status.js`.
- **Links** are tested directly against our own database. That is why the Cloudflare status page is not used: it reports trouble all over the world that our customers mostly do not notice.
- **Texts:** when all is well they are in `status.html`; what customers read during trouble is at the top of `status.js`.
- The page runs on Cloudflare too, so it is unreachable if Cloudflare itself is down.

## Pages per audience

`unmisso.com/voor/loodgieter` is the home page with its own heading, examples and first question. The texts are in `src/audiences.js`; `src/audience-page.js` puts them in place on every visit.

- **New audience:** add an entry to `audiences.js`. The page, its line in the sitemap and its link in the footer follow by themselves; `group` decides the footer column.
- **Search:** the title starts with "Sms bij gemiste oproep", and each page has its own example texts for a voicemail and an automatic WhatsApp reply, because people search for those. Write them for the audience: Google sees near-identical pages as [doorway abuse](https://developers.google.com/search/docs/essentials/spam-policies).
- **Offer, price and design** come from `index.html`, so change them there only. Texts that differ per audience carry a `data-text` attribute in that file.
- The prepared WhatsApp message says who the visitor is ("ik ben loodgieter"), so we see which page brings customers. It is left out for slechthorende ondernemers, because that is personal.

## Domain and email

- unmisso.com is the main domain. www.unmisso.com redirects to it. Both must be attached to the Worker in Cloudflare as a Custom Domain.
- All mail to @unmisso.com arrives through Email Routing in Cloudflare, with a catch-all.

## Making changes

- **Price:** in `index.html`, in the block `id="prijs"` and in the example message in the block `id="appje"`.
- **Terms:** in `voorwaarden.html`. Prices are in article 4. Customers get a month's notice of a change, so update the date at the bottom too.
- **Colours:** orange `#FF5630`, near black `#1C1310`, light pink `#FFEFEA`. Green `#25D366` is only for WhatsApp.
- **Share image:** `public/og.jpg` appears when you share the link.
- **82%:** comes from research by Quo (2026). The source is below the box; if you change the figure, change the source too.

## Good to know

- Blocks on the home page slide into place while scrolling (scroll reveal). Give a new block `class="reveal"` to join in; `site.js` does the rest. Visitors who turned off motion on their device see a still page.
- The site loads nothing from outside: no external fonts, no trackers, no cookies.
- The fonts are Figtree and Instrument Sans (SIL Open Font License, see `public/fonts/OFL.txt`).
