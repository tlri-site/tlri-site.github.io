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

// Desktop dropdown (Resources). Opens on click or hover; closes on Escape, a click outside, or leaving it.
function closeDropdowns(except?: Element | null) {
  document.querySelectorAll<HTMLElement>('[data-dropdown]').forEach((dd) => {
    if (dd === except) return;
    dd.querySelector('[data-dropdown-toggle]')?.setAttribute('aria-expanded', 'false');
    const panel = dd.querySelector<HTMLElement>('[data-dropdown-panel]');
    if (panel) panel.hidden = true;
  });
}

document.addEventListener('astro:page-load', () => {
  document.querySelectorAll<HTMLElement>('[data-dropdown]').forEach((dd) => {
    const toggle = dd.querySelector<HTMLButtonElement>('[data-dropdown-toggle]');
    const panel = dd.querySelector<HTMLElement>('[data-dropdown-panel]');
    if (!toggle || !panel) return;
    const open = (on: boolean) => {
      if (on) closeDropdowns(dd);
      toggle.setAttribute('aria-expanded', String(on));
      panel.hidden = !on;
    };
    let pointerInside = false;
    toggle.addEventListener('click', () => {
      // With a mouse, hovering opens the menu, so a click while over it keeps it open.
      if (pointerInside) return open(true);
      open(toggle.getAttribute('aria-expanded') !== 'true');
    });
    let timer: number | undefined;
    const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hoverable) {
      dd.addEventListener('pointerenter', () => {
        clearTimeout(timer);
        pointerInside = true;
        open(true);
      });
      dd.addEventListener('pointerleave', () => {
        pointerInside = false;
        timer = window.setTimeout(() => open(false), 180);
      });
    }
    dd.addEventListener('focusout', (e) => {
      if (!dd.contains(e.relatedTarget as Node)) open(false);
    });
  });
});

document.addEventListener('click', (e) => {
  const inside = (e.target as Element | null)?.closest?.('[data-dropdown]');
  closeDropdowns(inside);
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const openToggle = document.querySelector<HTMLButtonElement>('[data-dropdown-toggle][aria-expanded="true"]');
  if (openToggle) {
    closeDropdowns();
    openToggle.focus();
  }
});
