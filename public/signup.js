// Sign-up page: form, direct debit, 085 number.
// The code of this sign-up is behind the # of the address, so reloading the page does no harm.
import { ask, busy, byId, showStep } from '/core.js';
import { checkFields } from '/fields.js';
import { suggestLink } from '/link.js';

const PAUSE = 5000;
const form = byId('form');
const fieldsAreRight = checkFields(form);
const linkIsFree = suggestLink(form);

async function follow(token) {
  // Keeps asking after the payment too: once we approve, the page goes on by itself.
  let state = 'payment';
  while (state !== 'done') {
    try {
      const answer = await ask('/signup/check', { token });
      if (answer.state === 'done') {
        byId('number').textContent = answer.number.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
        byId('link').textContent = `Je link: unmisso.com/${answer.link}`;
        byId('setup').href = `/instellen#${answer.number}`;
      }
      if (answer.state !== state) showStep(answer.state);
      state = answer.state;
    } catch (error) {
      byId('waiting').textContent = error.message;
    }
    if (state !== 'done') await new Promise((resolve) => setTimeout(resolve, PAUSE));
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!fieldsAreRight()) return;
  busy(byId('submit'), async () => {
    if (!(await linkIsFree())) return;
    const input = Object.fromEntries(new FormData(form));
    const via = new URLSearchParams(location.search).get('via') ?? '';
    const { token, url, trial } = await ask('/signup', { ...input, no_prepaid: form.elements.no_prepaid.checked, terms: form.elements.terms.checked, via });
    byId('pay').href = url;
    sessionStorage.setItem('pay', url);
    // Once per 06 number. Say so before the payment, not after.
    if (!trial) byId('first').textContent = 'Met dit nummer heb je de 14 gratis dagen al gehad. Je betaalt daarom vanaf morgen.';
    history.replaceState(null, '', `#${token}`);
    showStep('payment');
    follow(token);
  });
});

const token = location.hash.slice(1);
const url = sessionStorage.getItem('pay');
if (token) {
  if (url) byId('pay').href = url;
  else byId('pay').hidden = true;
  showStep('payment');
  follow(token);
}
