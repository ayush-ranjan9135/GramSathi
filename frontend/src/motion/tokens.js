/*
 * One set of timings and curves for the whole site.
 * tailwind.config.js mirrors these as duration-press, duration-hover, ease-enter and ease-exit.
 */
export const DUR = { press: 0.12, hover: 0.2, page: 0.3, reveal: 0.6, fill: 0.8 };

export const EASE = {
  enter: [0.22, 1, 0.36, 1],
  exit: [0.4, 0, 1, 1],
  sweep: [0.65, 0, 0.35, 1],
};

/** Playful moments only: badges popping, cards landing. */
export const SPRING = { type: 'spring', stiffness: 380, damping: 26, mass: 0.9 };
/** Highlights that slide between options. Settles without overshoot. */
export const GLIDE = { type: 'spring', stiffness: 480, damping: 42, mass: 0.9 };

/** `delay` is left out unless given, because even a zero would override a parent's stagger. */
export const enter = (duration = DUR.page, delay) => ({ duration, ease: EASE.enter, ...(delay ? { delay } : {}) });
export const leave = (duration = DUR.hover) => ({ duration, ease: EASE.exit });

/** Lists stagger their first few items; the rest simply appear. */
export const STAGGER = 0.04;
export const STAGGER_LIMIT = 8;

/** How long a finished button shows its tick before the form moves on, in ms. */
export const TICK_HOLD = 450;
