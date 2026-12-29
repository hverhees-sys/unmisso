// Cancellation page. The link in the text message has a code behind the #.
import { ask, busy, byId, showError, showStep } from '/core.js';
import { checkFields } from '/fields.js';

const token = location.hash.slice(1);
const fieldsAreRight = checkFields(byId('form'));

function showDate(day) {
  const text = new Date(`${day}T12:00:00`).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  for (const element of document.querySelectorAll('.date')) element.textContent = text;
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
    showDate((await ask('/cancel', { token })).ends_on);
    showStep('done');
  });
});

if (token) {
  try {
    const { name, ends_on, cancelled } = await ask('/cancel/info', { token });
    byId('name').textContent = name;
    showDate(ends_on);
    showStep(cancelled ? 'done' : 'confirm');
  } catch (error) {
    showError(error);
  }
}
