// Site motion (PRD F10). Everything here is skipped when the visitor's device asks for reduced motion.
import { animate, inView, stagger } from 'motion';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function reveal() {
  // Groups: children of [data-reveal-group] come in one after another.
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    const items = Array.from(group.querySelectorAll<HTMLElement>(':scope > [data-reveal]'));
    if (!items.length) return;
    inView(
      group,
      () => {
        animate(items, { opacity: [0, 1], y: [18, 0] }, { duration: 0.55, delay: stagger(0.08), ease: [0.22, 1, 0.36, 1] });
      },
      { amount: 0.15 },
    );
  });
  // Single elements that are not inside a group.
  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    if (el.parentElement?.hasAttribute('data-reveal-group')) return;
    inView(
      el,
      () => {
        animate(el, { opacity: [0, 1], y: [18, 0] }, { duration: 0.55, ease: [0.22, 1, 0.36, 1] });
      },
      { amount: 0.15 },
    );
  });
}

function countUp() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;
    inView(
      el,
      () => {
        animate(0, target, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => (el.textContent = String(Math.round(v))) });
      },
      { amount: 0.6 },
    );
  });
}

function pointerCards() {
  // Curriculum cards follow the pointer with a soft glow and a slight tilt. Mouse and pen only.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll<HTMLElement>('[data-pointer-card]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

document.addEventListener('astro:page-load', () => {
  if (reduced()) {
    document.documentElement.classList.remove('motion-ok');
    return;
  }
  document.documentElement.classList.add('motion-ready');
  reveal();
  countUp();
  pointerCards();
});
