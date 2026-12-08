// Phone menu toggle. Re-attached after every page change (Astro view transitions).
const els = () => ({
  button: document.querySelector<HTMLButtonElement>('[data-menu-toggle]'),
  panel: document.querySelector<HTMLElement>('[data-menu-panel]'),
});

function setOpen(open: boolean) {
  const { button, panel } = els();
  if (!button || !panel) return;
  button.setAttribute('aria-expanded', String(open));
  panel.classList.toggle('hidden', !open);
  button.querySelector('[data-icon-open]')?.classList.toggle('hidden', open);
  button.querySelector('[data-icon-close]')?.classList.toggle('hidden', !open);
  document.body.classList.toggle('overflow-hidden', open);
}

document.addEventListener('astro:page-load', () => {
  const { button } = els();
  button?.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
});

// Attached once: Escape closes the menu.
document.addEventListener('keydown', (e) => {
  const { button } = els();
  if (e.key === 'Escape' && button?.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    button.focus();
  }
});

// Never carry an open menu or a locked page into the next page.
document.addEventListener('astro:before-swap', () => document.body.classList.remove('overflow-hidden'));
