// The customer's own link in the sign-up form. We fill it in from the company name.
// If it is taken, we put a good free one in its place and show a few others to choose from.
import { ask, byId } from '/core.js';
import { showProblem } from '/fields.js';

const FROM = ['name', 'phone', 'lastname', 'city'];

/** Returns a check for when the form is sent. It is true if the link is free. */
export function suggestLink(form) {
  const input = byId('slug');
  const hint = byId('slug-hint');
  const list = byId('suggestions');
  const standard = hint.textContent;
  let typed = false;
  let latest = 0;

  function choose(link) {
    typed = true;
    input.value = link;
    showProblem(input, '');
    hint.textContent = `unmisso.com/${link} is vrij.`;
    list.hidden = true;
  }

  function show(links) {
    list.replaceChildren(...links.map((link) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: link });
      button.addEventListener('click', () => {
        choose(link);
        input.focus();
      });
      return button;
    }));
    list.hidden = !links.length;
  }

  async function check() {
    const own = typed && input.value.trim();
    if (!own && !form.elements.name.value.trim()) return false;
    const question = ++latest;
    const values = Object.fromEntries(FROM.map((name) => [name, form.elements[name].value]));
    let answer;
    try {
      answer = await ask('/signup/link', { ...values, slug: own || '' });
    } catch (error) {
      if (question === latest) {
        showProblem(input, error.message);
        show([]);
      }
      return false;
    }
    // Someone typed on in the meantime, so a newer question is on its way.
    if (question !== latest) return false;
    const { link, free, suggestions } = answer;
    const [best, ...others] = suggestions;
    const replace = !own && !free && best;
    input.value = replace ? best : link;
    showProblem(input, free || replace ? '' : `unmisso.com/${link} is al bezet. ${best ? 'Deze zijn nog vrij:' : 'Kies een andere link.'}`);
    if (replace) hint.textContent = `unmisso.com/${link} is al bezet. Deze is vrij${others.length ? ', net als:' : '.'}`;
    else hint.textContent = free ? `unmisso.com/${link} is vrij.` : standard;
    show(free ? [] : replace ? others : suggestions);
    return Boolean(free || replace);
  }

  for (const name of FROM) form.elements[name].addEventListener('change', () => { if (!typed) check(); });
  input.addEventListener('input', () => {
    typed = Boolean(input.value.trim());
    // An answer that is still on its way must not overwrite what someone types.
    latest++;
  });
  input.addEventListener('change', check);

  return async () => {
    typed = true;
    const free = await check();
    if (!free) input.focus();
    return free;
  };
}
