// Checks and tidies what someone types, field by field. The core checks everything again
// and stores phone numbers in the international format.
const FORMATS = {
  phone(value) {
    const number = value.replace(/\(0\)|[\s()./-]/g, '').replace(/^(\+31|0031|31|0)(?=6)/, '0');
    return /^06\d{8}$/.test(number) && number.replace(/^(..)(....)(....)$/, '$1 $2 $3');
  },
  zipcode(value) {
    const zipcode = value.replace(/\s/g, '').toUpperCase();
    return /^[1-9]\d{3}[A-Z]{2}$/.test(zipcode) && zipcode.replace(/^(....)/, '$1 ');
  },
  email(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.toLowerCase();
  },
  provider(value) {
    return !UNSUPPORTED_PROVIDERS.includes(value) && value;
  },
  address(value) {
    return /\p{L}.*\d/u.test(value) && value;
  },
};
// Calls cannot be forwarded to us from these providers. The core refuses them too.
const UNSUPPORTED_PROVIDERS = ['hollandsnieuwe', 'Lebara'];
const MESSAGES = {
  phone: 'Vul een Nederlands 06-nummer in, zoals 06 1234 5678.',
  zipcode: 'Vul een Nederlandse postcode in, zoals 1234 AB.',
  email: 'Dit e-mailadres klopt niet.',
  provider: 'Onze service werkt helaas niet met deze provider.',
  address: 'Vul je straat en huisnummer in.',
};

export function showProblem(input, message) {
  const id = `${input.id}-problem`;
  let problem = document.getElementById(id);
  if (!problem) {
    problem = Object.assign(document.createElement('p'), { id, className: 'problem' });
    (input.closest('.link') ?? input).after(problem);
    input.setAttribute('aria-describedby', `${id} ${input.getAttribute('aria-describedby') ?? ''}`.trim());
  }
  problem.textContent = message;
  problem.hidden = !message;
  input.setAttribute('aria-invalid', Boolean(message));
}

function check(input) {
  const value = input.value.trim().replace(/\s+/g, ' ');
  const format = FORMATS[input.name];
  const tidy = value && format ? format(value) : value;
  if (tidy) input.value = tidy;
  const empty = input.name === 'provider' ? 'Kies je provider.' : `Vul je ${input.labels[0].textContent.replace(/^(Je|Jouw) /, '').replace(/^\p{Lu}(?=[\p{Ll}-])/u, (c) => c.toLowerCase())} in.`;
  showProblem(input, tidy ? '' : value ? MESSAGES[input.name] : empty);
  return Boolean(tidy);
}

/** Checks each field when someone leaves it. Returns a check for the whole form, for when they send it. */
export function checkFields(form) {
  const inputs = [...form.querySelectorAll('.field input, .field select')];
  for (const input of inputs) {
    input.addEventListener('change', () => check(input));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') showProblem(input, '');
    });
  }
  return () => {
    const wrong = inputs.filter((input) => !check(input));
    wrong[0]?.focus();
    return !wrong.length;
  };
}
