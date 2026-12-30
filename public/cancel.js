// Cancellation page. The link in the text message has a code behind the #.
import { ask, busy, byId, showError, showStep } from '/core.js';
import { checkFields } from '/fields.js';

const token = location.hash.slice(1);
const fieldsAreRight = checkFields(byId('form'));

function showEnd({ ends_on: day, trial }) {
  const text = new Date(`${day}T12:00:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  for (const element of document.querySelectorAll('.date')) element.textContent = text;
  if (trial) for (const element of document.querySelectorAll('.bill')) element.textContent = 'Je proef is gratis, dus je krijgt geen factuur.';
}

byId('form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!fieldsAreRight()) return;
  busy(event.submitter ?? byId('form').querySelector('button'), async () => {
    await ask('/cancel/link', { phone: byId('phone').value });
    showStep('sent');
  });
});

byId('confirm').addEventListener('click', () => {
  busy(byId('confirm'), async () => {
    showEnd(await ask('/cancel', { token }));
    showStep('done');
  });
});

if (token) {
  try {
    const info = await ask('/cancel/info', { token });
    byId('name').textContent = info.name;
    showEnd(info);
    showStep(info.cancelled ? 'done' : 'confirm');
  } catch (error) {
    showError(error);
  }
}
