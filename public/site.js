// Unmisso: the value calculator, the questions and the WhatsApp button.
const $ = (id) => document.getElementById(id);

// What is a new customer worth? Of ten missed new callers, eight do not call again.
const withDots = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const choices = [...document.querySelectorAll('.choice')];
function setAmount(n) {
  $('amount').value = n ? withDots(n) : '';
  $('at-stake').textContent = withDots(n * 8);
  choices.forEach((c) => c.setAttribute('aria-pressed', String(Number(c.dataset.amount) === n)));
}
choices.forEach((c) => c.addEventListener('click', () => setAmount(Number(c.dataset.amount))));
$('amount').addEventListener('input', (e) => setAmount(Number(e.target.value.replace(/\D/g, '').slice(0, 7))));

// Questions: only one is open at a time. The question you tap stays in place,
// even when an answer above it closes. (Older browsers do not know <details name> yet.)
const questions = [...document.querySelectorAll('details[name="question"]')];
questions.forEach((q) => q.querySelector('summary').addEventListener('click', () => {
  if (q.open) return;
  const top = q.getBoundingClientRect().top;
  questions.forEach((other) => { if (other !== q) other.open = false; });
  scrollBy({ top: q.getBoundingClientRect().top - top, behavior: 'instant' });
}));

// The WhatsApp button appears once the visitor has scrolled past the header with the orange block.
const chat = document.querySelector('.chat');
const header = document.querySelector('header');
const toggleChat = () => chat.classList.toggle('waiting', header.getBoundingClientRect().bottom > 1);
addEventListener('scroll', toggleChat, { passive: true });
addEventListener('resize', toggleChat);
toggleChat();
