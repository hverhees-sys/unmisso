// Unmisso setup page: fills the customer's own 085 number into the forwarding codes.
// A personal link fills it in right away: unmisso.com/instellen#0851234567
// Browsers do not send the part after # to the server, so the number stays on the device.
const input = document.getElementById('number');
const message = document.getElementById('message');
const hint = message.textContent;
const codes = [...document.querySelectorAll('code[data-before]')];

/** Returns the nine digits after the 0 or +31, or null if this is not an 085 number. */
function parse(text) {
  return text.replace(/\(0\)/, '').replace(/\D/g, '').match(/^(?:0031|31|0)(85\d{7})$/)?.[1] ?? null;
}

function update() {
  const number = parse(input.value);
  for (const code of codes) {
    const { before, after } = code.dataset;
    const target = document.createElement(number ? 'span' : 'i');
    target.textContent = number ? `0${number}` : '085-nummer';
    code.replaceChildren(before, target, after);
    // The code in the drawn phone has no copy button.
    const button = code.closest('li')?.querySelector('.copy');
    if (button) button.disabled = !number;
  }
  const digits = input.value.replace(/\D/g, '');
  if (number) message.textContent = 'Je code staat klaar.';
  else message.textContent = digits.length >= 10 ? 'Dit is geen 085-nummer. Controleer het nummer dat je van ons kreeg.' : hint;
}

function fillFromLink() {
  const number = parse(location.hash);
  if (number) input.value = `0${number}`.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
  update();
}

for (const button of document.querySelectorAll('.copy')) {
  const code = button.closest('li').querySelector('code');
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Gekopieerd';
    } catch {
      // Copying is blocked: select the code, so the customer can copy it by hand.
      getSelection().selectAllChildren(code);
      button.textContent = 'Geselecteerd';
    }
    setTimeout(() => { button.textContent = 'Kopieer'; }, 2000);
  });
}

const pause = document.querySelector('.pause');
pause.hidden = false;
pause.addEventListener('click', () => {
  const paused = pause.closest('.demo').classList.toggle('paused');
  pause.textContent = paused ? 'Speel af' : 'Pauzeer';
});

input.addEventListener('input', update);
addEventListener('hashchange', fillFromLink);
fillFromLink();
