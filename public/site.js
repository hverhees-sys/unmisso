// Unmisso: rekenkader, appje-formulier en de melding na "Direct starten".
const MAIL = 'hallo@unmisso.com';
const $ = (id) => document.getElementById(id);

// Wat is een nieuwe klant waard? Tien gemiste nieuwe bellers, acht bellen niet opnieuw.
const punten = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const keuzes = [...document.querySelectorAll('.keuze')];
function zetBedrag(n) {
  $('bedrag').value = n ? punten(n) : '';
  $('opspel').textContent = punten(n * 8);
  keuzes.forEach((k) => k.setAttribute('aria-pressed', String(Number(k.dataset.bedrag) === n)));
}
keuzes.forEach((k) => k.addEventListener('click', () => zetBedrag(Number(k.dataset.bedrag))));
$('bedrag').addEventListener('input', (e) => zetBedrag(Number(e.target.value.replace(/\D/g, '').slice(0, 7))));

// Direct starten: de link opent de mail, de melding helpt als er niets opent.
document.querySelectorAll('[data-start]').forEach((a) => a.addEventListener('click', () => { $('melding').hidden = false; }));
$('sluit').addEventListener('click', () => { $('melding').hidden = true; });
$('kopieer').addEventListener('click', async (e) => {
  try { await navigator.clipboard.writeText(MAIL); e.target.textContent = 'Gekopieerd'; }
  catch { e.target.textContent = MAIL; }
});

// Vragen: er staat er steeds maar een open. De vraag waar je op tikt blijft op zijn plek staan,
// ook als er erboven een antwoord dichtklapt. (Oudere browsers kennen <details name> nog niet.)
const vragen = [...document.querySelectorAll('details[name="vraag"]')];
vragen.forEach((v) => v.querySelector('summary').addEventListener('click', () => {
  if (v.open) return;
  const plek = v.getBoundingClientRect().top;
  vragen.forEach((ander) => { if (ander !== v) ander.open = false; });
  scrollBy({ top: v.getBoundingClientRect().top - plek, behavior: 'instant' });
}));

// Appje aanvragen: zet het nummer in een mail.
$('appje-formulier').addEventListener('submit', (e) => {
  e.preventDefault();
  const nummer = $('nummer').value.trim();
  const goed = /^(06|\+316|00316)\d{8}$/.test(nummer.replace(/[\s\-().]/g, ''));
  $('fout').hidden = goed;
  if (!goed) { $('nummer').focus(); return; }
  const tekst = 'Hoi Unmisso,\r\n\r\nStuur mij een appje met meer info.\r\n\r\nMijn 06-nummer: ' + nummer + '\r\n';
  $('appje-klaar').hidden = false;
  location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Stuur mij een appje') + '&body=' + encodeURIComponent(tekst);
});
$('nummer').addEventListener('input', () => { $('fout').hidden = true; });
