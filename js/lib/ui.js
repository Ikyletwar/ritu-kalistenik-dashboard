/** Toast global dipakai timer dan aksi progress. */
export function notify(message) {
  document.dispatchEvent(new CustomEvent('ritu:toast', { detail: { message } }));
}

export function initToast(root) {
  let hideTimer;

  document.addEventListener('ritu:toast', (event) => {
    const message = event.detail?.message;
    if (!message || !root) return;

    root.textContent = message;
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-visible'));

    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      root.classList.remove('is-visible');
      window.setTimeout(() => {
        root.hidden = true;
      }, 220);
    }, 2600);
  });
}
