// What the sign-up and cancellation pages share.
export const byId = (id) => document.getElementById(id);

/** Asks the core. Throws an error with a Dutch message for the visitor. */
export async function ask(path, body) {
  let response;
  try {
    // A plain text body keeps this a simple request, without an extra check by the browser.
    response = await fetch(`https://core.unmisso.com${path}`, { method: 'POST', body: JSON.stringify(body) });
  } catch {
    throw new Error('Geen verbinding. Controleer je internet en probeer het opnieuw.');
  }
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(answer.message ?? 'Er ging iets mis. Probeer het zo nog eens of app ons.');
  return answer;
}

export function showError(error) {
  byId('error').textContent = error?.message ?? '';
  byId('error').hidden = !error;
}

export function showStep(name) {
  for (const section of document.querySelectorAll('section')) section.hidden = section.id !== `step-${name}`;
  byId(`step-${name}`).querySelector('h1').focus();
  scrollTo(0, 0);
}

/** Runs a task while its button is off, so nobody sends anything twice. */
export async function busy(button, task) {
  button.disabled = true;
  showError(null);
  try {
    await task();
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
}
