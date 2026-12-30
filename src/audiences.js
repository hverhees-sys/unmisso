/**
 * The pages per audience: unmisso.com/voor/<key>.
 *
 * Each page is the home page with the texts below in place of the general ones,
 * so the offer, the price and the design are kept in one place: index.html.
 * A new audience needs only a new entry here. Every text is plain text.
 *
 * - title, description: for search engines and shared links
 * - heading: two lines
 * - intro, howHeading, situation: the header, the explanation and its first step
 * - business, link: who sends the example text message
 * - question, answer: the example chat
 * - amounts: three examples of what a customer is worth; the middle one is preselected.
 *   Leave out to keep those of the home page.
 * - iAm: how the visitor introduces themselves in the prepared WhatsApp message, so
 *   we can see which page brings customers. Leave out when that is too personal.
 * - faq: one extra question, shown first
 */
export const AUDIENCES = {
  loodgieter: {
    title: 'Unmisso voor loodgieters | Gemiste oproep? Toch een klus.',
    description: 'Handen vol en de telefoon gaat? Je beller krijgt meteen een sms en appt je de klus. Probeer het 14 dagen gratis.',
    heading: ['Onder de gootsteen?', 'Toch een klus.'],
    intro: 'Neem je niet op, dan krijgt je beller meteen een sms met een link naar jouw WhatsApp. Zo staat de klus al in je telefoon als je klaar bent.',
    howHeading: 'Jij maakt de klus af, de volgende appt alvast',
    situation: 'Je ligt onder een gootsteen, staat op het dak of hebt natte handen.',
    business: 'Jansen Loodgieters',
    link: 'jansen',
    question: 'Hoi, mijn kraan lekt. Heb je vandaag tijd? Ik stuur een foto mee.',
    answer: 'Ja, rond vier uur ben ik er.',
    amounts: [['Kraan', 150], ['Cv-ketel', 2000], ['Badkamer', 10000]],
    iAm: 'ik ben loodgieter',
    faq: ['Werkt het ook in een kruipruimte zonder bereik?', 'Ja. Bij het instellen zet je dat met één extra code aan. Je beller krijgt dan ook een sms als je telefoon geen bereik heeft.'],
  },
  schoonheidssalon: {
    title: 'Unmisso voor schoonheidssalons | Gemiste oproep? Toch een afspraak.',
    description: 'Midden in een behandeling en de telefoon gaat? Je beller krijgt meteen een sms en appt je. Probeer het 14 dagen gratis.',
    heading: ['Midden in een behandeling?', 'Toch een afspraak.'],
    intro: 'Laat de telefoon gaan. Je beller krijgt meteen een sms met een link naar jouw WhatsApp, en jij houdt je aandacht bij je klant.',
    howHeading: 'Jij behandelt door, je volgende klant appt alvast',
    situation: 'Je bent alleen in de salon en midden in een behandeling.',
    business: 'Salon Noor',
    link: 'salon-noor',
    question: 'Hoi! Heb je deze week nog plek voor een gezichtsbehandeling?',
    answer: 'Ja, donderdag om 14.00 uur. Zal ik je inplannen?',
    amounts: [['Behandeling', 75], ['Kuur', 300], ['Vaste klant', 600]],
    iAm: 'ik heb een schoonheidssalon',
    faq: ['Ik werk al met online boeken. Heb ik hier dan iets aan?', 'Ja, voor klanten die toch bellen. Zij appen je, en jij stuurt ze bijvoorbeeld je boekingslink.'],
  },
  slechthorend: {
    title: 'Unmisso voor slechthorende ondernemers | Liever appen dan bellen',
    description: 'Is bellen lastig? Je beller krijgt meteen een sms en appt je. Zo gaat het gesprek verder in tekst. Probeer het 14 dagen gratis.',
    heading: ['Liever appen', 'dan bellen?'],
    intro: 'Laat de telefoon gaan. Je beller krijgt meteen een sms met een link naar jouw WhatsApp. Zo gaat het gesprek verder in tekst.',
    howHeading: 'Je klant belt, jij leest het rustig terug',
    situation: 'Je hoort de telefoon niet, of je neemt liever niet op.',
    business: 'Atelier Vos',
    link: 'atelier-vos',
    question: 'Hoi, kun je een stoel opnieuw bekleden? Ik stuur een foto mee.',
    answer: 'Zeker! Wat zijn de maten?',
    faq: ['Staat in de sms dat ik slechthorend ben?', 'Nee. Er staat alleen dat je de oproep hebt gemist en dat de beller je kan appen. Wat je verder vertelt, bepaal je zelf.'],
  },
};
