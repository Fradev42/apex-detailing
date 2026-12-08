// Beheer: schakelaars slaan meteen op, zonder op "Opslaan" te moeten klikken.
document.querySelectorAll('form[data-auto]').forEach((form) => {
  form.classList.add('is-auto');
  form.addEventListener('change', () => form.requestSubmit());
});
