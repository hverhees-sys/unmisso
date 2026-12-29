# Unmisso website

The Unmisso website. Everything in the `public` folder goes live on https://unmisso.com. The texts on the site are Dutch, because customers read them.

## How it works

- The site is one page: `public/index.html`. There are also `privacy.html` and `404.html`.
- The site runs on Cloudflare as the Worker `unmisso`. There is no build step: the `public` folder is deployed as it is.
- `src/index.js` looks at every visit first and redirects www, other domains and insecure visits (http) to https://unmisso.com.
- `wrangler.jsonc` tells Cloudflare which folder the site is. The name in that file must stay equal to the name of the Worker.
- This repository is connected to the Worker in Cloudflare (Settings, Builds), so every change on the `main` branch goes live automatically.

## Short links for the text message

`unmisso.com/jansen` redirects to that business owner's WhatsApp. The numbers are in the Unmisso database, not here. The Worker `unmisso-core` looks them up.

- Old links stored as a secret in Cloudflare (`LINK_JANSEN`) keep working as long as the slug is not in the database.
- Never put numbers in this repository, because it is public.

## Signing up temporarily goes by WhatsApp

- **Direct starten** (three links) opens WhatsApp to the Unmisso business number, with lines for company name, phone number and provider.
- **App ons** and **Stuur ons een appje** open the same chat with a short question.
- **Vraag? App ons** is the button at the bottom right of every page. On the home page it appears after scrolling down (`site.js`). It is a plain link, not a chatbot. A new page needs the same `.chat` link and style.
- The number is in the `wa.me` links on all three pages, in the visible text of `index.html` and `privacy.html`, and in `scripts/check.mjs` as the only real mobile number that may be public. If it changes, change it everywhere.
- The email address stays in the footer and in `privacy.html`, for people without WhatsApp and because Dutch law (article 3:15d BW) names an email address among the contact details.
- The site stores nothing. When a real form is added, also update `privacy.html` and the `Content-Security-Policy` line in `public/_headers`.
- The design of the real sign-up steps (number, company, switching on, test call, payment) is on the Claude canvas "Unmisso website".

## Sign-up and cancellation

- `aanmelden.html` and `opzeggen.html` talk to the core (`core.unmisso.com`), which is in the private repository. `public/core.js` holds what they share.
- `unmisso.com/aanmelden?via=jansen` remembers who referred the customer.
- **Before it opens:** the core has to be connected to Moneybird, `voorwaarden.html` has to exist, and `privacy.html` has to say what the form stores. Only then point **Direct starten** to `/aanmelden`.

## Domain and email

- unmisso.com is the main domain. www.unmisso.com redirects to it. Both must be attached to the Worker in Cloudflare as a Custom Domain.
- All mail to @unmisso.com arrives through Email Routing in Cloudflare, with a catch-all.

## Making changes

- **Price:** in `index.html`, in the block `id="prijs"` and in the example message in the block `id="appje"`.
- **Colours:** orange `#FF5630`, near black `#1C1310`, light pink `#FFEFEA`. Green `#25D366` is only for WhatsApp.
- **Share image:** `public/og.jpg` appears when you share the link.
- **82%:** comes from research by Quo (2026). The source is below the box; if you change the figure, change the source too.

## Good to know

- The site loads nothing from outside: no external fonts, no trackers, no cookies.
- The fonts are Figtree and Instrument Sans (SIL Open Font License, see `public/fonts/OFL.txt`).
