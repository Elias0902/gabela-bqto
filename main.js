(() => {
  const banner = document.getElementById('campaign-banner');
  const trigger = document.getElementById('campaign-open');
  const dialog = document.getElementById('campaign-dialog');
  if (!banner || !trigger || !dialog) return;

  // Medianoche en Barquisimeto, al terminar el 31 de diciembre de 2026.
  const endsAt = Date.parse('2027-01-01T00:00:00-04:00');
  const parts = ['days', 'hours', 'minutes', 'seconds'];
  const elementsByPart = parts.map(part =>
    document.querySelectorAll(`[data-countdown] [data-time-part="${part}"]`)
  );
  const supportsDialog = typeof dialog.showModal === 'function';
  let tick;

  function updateCountdown() {
    window.clearTimeout(tick);

    const remaining = endsAt - Date.now();
    if (remaining <= 0) {
      banner.hidden = true;
      if (dialog.open) dialog.close();
      document.removeEventListener('visibilitychange', updateCountdown);
      window.removeEventListener('pageshow', updateCountdown);
      return;
    }

    const seconds = Math.ceil(remaining / 1000);
    const values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ];

    elementsByPart.forEach((elements, index) => {
      const text = String(values[index]).padStart(2, '0');
      elements.forEach(element => {
        if (element.textContent !== text) element.textContent = text;
      });
    });

    banner.hidden = false;
    tick = window.setTimeout(updateCountdown, remaining % 1000 || 1000);
  }

  function openDialog() {
    if (Date.now() >= endsAt) {
      updateCountdown();
      return;
    }

    if (!dialog.open) dialog.showModal();
  }

  document.addEventListener('visibilitychange', updateCountdown);
  window.addEventListener('pageshow', updateCountdown);
  updateCountdown();

  if (!supportsDialog) {
    trigger.hidden = true;
    return;
  }

  if (banner.hidden) return;

  trigger.addEventListener('click', openDialog);
  dialog.querySelectorAll('[data-campaign-close]').forEach(button => {
    button.addEventListener('click', () => dialog.close());
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;

    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right ||
        event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    if (document.activeElement === document.body) {
      const focusTarget = banner.hidden ? document.querySelector('header a[href]') : trigger;
      focusTarget?.focus({ preventScroll: true });
    }
  });

  openDialog();
})();
