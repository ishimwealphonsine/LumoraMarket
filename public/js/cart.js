document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!form.matches('form[action^="/cart/add"]')) return;

  const button = form.querySelector('button[type="submit"]');
  if (!button) return;

  button.classList.add('is-loading');
  button.dataset.originalText = button.innerHTML;
  button.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Adding';
});

document.addEventListener('input', (event) => {
  const input = event.target;
  if (!input.matches('.quantity-form input[name="quantity"]')) return;

  const value = Math.max(1, Number(input.value) || 1);
  input.value = value;
});
