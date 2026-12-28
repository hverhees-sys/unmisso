# Unmisso, website

De website van Unmisso. Alles in de map `public` komt live op https://unmisso.com.

## Zo werkt het

- De site is één pagina: `public/index.html`. Daarnaast zijn er `privacy.html` en `404.html`.
- De site draait bij Cloudflare als Worker `unmisso`. Er is geen build-stap: de map `public` wordt geplaatst zoals hij is.
- `src/index.js` kijkt bij elk bezoek eerst mee en stuurt www, andere domeinen en onbeveiligde bezoeken (http) door naar https://unmisso.com.
- `wrangler.jsonc` vertelt Cloudflare welke map de site is. De naam in dat bestand moet gelijk blijven aan de naam van de Worker.
- Zodra deze repository in Cloudflare aan de Worker is gekoppeld (Settings, Builds), komt elke wijziging op de branch `main` vanzelf live.

## Korte links voor de sms

`unmisso.com/jansen` stuurt door naar de WhatsApp van die ondernemer. Zo voeg je er een toe:

1. Open in Cloudflare de Worker `unmisso` en ga naar Settings, Variables and Secrets.
2. Voeg een variabele toe van het type **Secret**, met als naam `LINK_JANSEN` en als waarde het WhatsApp-nummer, bijvoorbeeld `31612345678`.
3. Klik op Deploy en open de link op je telefoon.

- Heeft de naam een streepje, gebruik dan een laag streepje: `/jansen-bouw` hoort bij `LINK_JANSEN_BOUW`.
- Kies altijd Secret. Een gewone variabele (Text) verdwijnt bij de volgende publicatie.
- Zet nummers nooit in deze repository, want die is openbaar.

## Aanmelden is tijdelijk via e-mail

- **Direct starten** (drie knoppen) opent een mail aan hallo@unmisso.com, met regels voor bedrijfsnaam, telefoonnummer en provider. Onderin verschijnt een melding voor wie geen mailprogramma heeft.
- **Ontvang een appje** zet het ingevulde 06-nummer ook in een mail. Het appje stuur je daarna zelf.
- De site slaat niets op. Komt er een echt formulier, pas dan ook `privacy.html` en de regel `Content-Security-Policy` in `public/_headers` aan.
- Het ontwerp van de echte aanmeldstappen (nummer, bedrijf, aanzetten, proefoproep, betalen) staat op het Claude-canvas "Unmisso website".

## Domein en e-mail

- unmisso.com is het hoofddomein. www.unmisso.com verwijst daarnaar door. Beide moeten in Cloudflare als Custom Domain aan de Worker hangen.
- Alle mail aan @unmisso.com komt binnen via Email Routing in Cloudflare, met een catch-all.

## Aanpassen

- **Prijs:** staat in `index.html` in het blok `id="prijs"` en in het voorbeeldappje in het blok `id="appje"`.
- **Kleuren:** oranje `#FF5630`, bijna zwart `#1C1310`, lichtroze `#FFEFEA`. Groen `#25D366` is alleen voor WhatsApp.
- **Deelplaatje:** `public/og.jpg` verschijnt als je de link deelt.
- **82%:** komt uit onderzoek van Quo (2026). De bron staat onder het kader; verander je het cijfer, pas dan ook de bron aan.

## Goed om te weten

- De site laadt niets van buiten: geen externe lettertypen, geen trackers, geen cookies.
- De lettertypen zijn Figtree en Instrument Sans (SIL Open Font License, zie `public/fonts/OFL.txt`).
