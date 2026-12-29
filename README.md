# Unmisso website

The Unmisso website. Everything in the `public` folder goes live on https://unmisso.com. The texts on the site are Dutch, because customers read them.

## How it works

- The site is one page: `public/index.html`. There are also `privacy.html` and `404.html`.
- The site runs on Cloudflare as the Worker `unmisso`. There is no build step: the `public` folder is deployed as it is.
- `src/index.js` looks at every visit first and redirects www, other domains and insecure visits (http) to https://unmisso.com.
- `wrangler.jsonc` tells Cloudflare which folder the site is. The name in that file must stay equal to the name of the Worker.
- This repository is connected to the Worker in Cloudflare (Settings, Builds), so every change on the `main` branch goes live automatically.

## Korte links voor de sms

`unmisso.com/jansen` stuurt door naar de WhatsApp van die ondernemer. Zo voeg je er een toe:

1. Open in Cloudflare de Worker `unmisso` en ga naar Settings, Variables and Secrets.
2. Voeg een variabele toe van het type **Secret**, met als naam `LINK_JANSEN` en als waarde het WhatsApp-nummer, bijvoorbeeld `31612345678`.
3. Klik op Deploy en open de link op je telefoon.

- Heeft de naam een streepje, gebruik dan een laag streepje: `/jansen-bouw` hoort bij `LINK_JANSEN_BOUW`.
- Kies altijd Secret. Een gewone variabele (Text) verdwijnt bij de volgende publicatie.
- Zet nummers nooit in deze repository, want die is openbaar.

## Signing up temporarily goes by email

- **Direct starten** (three buttons) opens an email to hallo@unmisso.com, with lines for company name, phone number and provider. A notice appears at the bottom for people without an email program.
- **Ontvang een appje** also puts the entered mobile number in an email. You then send the WhatsApp message yourself.
- The site stores nothing. When a real form is added, also update `privacy.html` and the `Content-Security-Policy` line in `public/_headers`.
- The design of the real sign-up steps (number, company, switching on, test call, payment) is on the Claude canvas "Unmisso website".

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
