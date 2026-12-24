import React, { createContext, forwardRef, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useAnimate, useReducedMotion } from 'motion/react';
import { DUR, EASE, SPRING, STAGGER, STAGGER_LIMIT, enter, leave } from './tokens';
import { STAGES, useSeen } from './hooks';

export * from './tokens';
export * from './hooks';

/* ---------- Entrances ---------- */

/** Page content fades and rises a little; the sidebar around it stays still. */
export const PageTransition = ({ children, className, y = 10 }) => (
  <motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={enter()}>
    {children}
  </motion.div>
);

/** Rises into place the first time it is scrolled to. */
export const Reveal = ({ as = 'div', delay = 0, y = 26, x = 0, children, ...rest }) => {
  const ref = useRef(null);
  const seen = useSeen(ref);
  const reduced = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      ref={ref}
      data-reveal=""
      initial={{ opacity: 0, y, x }}
      animate={seen ? { opacity: 1, y: 0, x: 0 } : undefined}
      transition={enter(DUR.reveal, reduced ? 0 : delay)}
      {...rest}
    >
      {children}
    </Tag>
  );
};

const RISE = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: enter(DUR.reveal) } };

/** Children marked <StaggerItem> arrive one after another. `still` shows them already in place. */
export const Stagger = ({ as = 'div', gap = 0.08, delay = 0, play, still = false, children, ...rest }) => {
  const ref = useRef(null);
  const seen = useSeen(ref);
  const reduced = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      ref={ref}
      initial={still ? false : 'hidden'}
      animate={still || (play === undefined ? seen : play) ? 'show' : 'hidden'}
      variants={{ hidden: {}, show: { transition: reduced ? {} : { staggerChildren: gap, delayChildren: delay } } }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export const StaggerItem = ({ as = 'div', variants = RISE, ...rest }) => {
  const Tag = motion[as];
  return <Tag data-reveal="" variants={variants} {...rest} />;
};

/* ---------- Lists ---------- */

const ListContext = createContext({ intro: { current: false }, dependency: '', moves: true });

/**
 * Keeps a list calm while it changes: items slide to new places, new ones fade in, removed ones fade out.
 * `dependency` is anything that changes when items move or change height.
 */
export const AnimatedList = ({ as: Tag = 'div', items, dependency, intro: playIntro = true, pop = true, children, className = '', ...rest }) => {
  const intro = useRef(playIntro);
  useEffect(() => { intro.current = false; }, []);
  const value = {
    intro,
    dependency: dependency ?? items.map((item) => item._id).join(),
    // Measuring hundreds of cards costs more than the movement is worth
    moves: items.length <= 60,
  };
  return (
    <ListContext.Provider value={value}>
      <Tag className={`relative ${className}`} {...rest}>
        <AnimatePresence mode={pop ? 'popLayout' : 'sync'}>{children}</AnimatePresence>
      </Tag>
    </ListContext.Provider>
  );
};

export const AnimatedItem = forwardRef(({ as = 'div', index = 0, from = 10, children, ...rest }, ref) => {
  const { intro, dependency, moves } = useContext(ListContext);
  const reduced = useReducedMotion();
  // Decided once: during the first showing only the first few items are staggered
  const [entrance] = useState(() => {
    if (!intro.current) return { initial: { opacity: 0, y: from }, delay: 0 };
    return index < STAGGER_LIMIT ? { initial: { opacity: 0, y: 10 }, delay: index * STAGGER } : { initial: false, delay: 0 };
  });
  const Tag = motion[as];
  return (
    <Tag
      ref={ref}
      layout={moves && !reduced ? 'position' : false}
      layoutDependency={dependency}
      initial={entrance.initial}
      animate={{ opacity: 1, y: 0, transition: enter(DUR.page, reduced ? 0 : entrance.delay) }}
      exit={{ opacity: 0, scale: 0.98, transition: leave(DUR.press) }}
      transition={{ layout: { duration: DUR.page, ease: EASE.enter } }}
      {...rest}
    >
      {children}
    </Tag>
  );
});
AnimatedItem.displayName = 'AnimatedItem';

/* ---------- Numbers and bars ---------- */

/** Counts from the last value to the new one. `play={false}` shows the first value straight away. */
export const CountUp = ({ value, format = String, play = true, start = true, delay = 0 }) => {
  const target = Number(value) || 0;
  const reduced = useReducedMotion();
  const node = useRef(null);
  const current = useRef(play && !reduced ? 0 : target);
  const print = useRef(format);
  print.current = format;
  const [initialText] = useState(() => format(current.current));

  useEffect(() => {
    if (!start) return undefined;
    const show = (number) => {
      current.current = number;
      if (node.current) node.current.textContent = print.current(number);
    };
    if (reduced || current.current === target) {
      show(target);
      return undefined;
    }
    const controls = animate(current.current, target, {
      duration: DUR.fill,
      delay,
      ease: EASE.enter,
      onUpdate: (number) => show(Math.round(number)),
      onComplete: () => show(target),
    });
    return () => controls.stop();
  }, [target, start, reduced, delay]);

  return (
    <span className="relative tabular-nums">
      <span className="sr-only">{format(target)}</span>
      <span ref={node} aria-hidden="true">{initialText}</span>
    </span>
  );
};

/** A bar that slides out to its value. Moves by transform, so it never causes layout work. */
export const BarFill = ({ percent, tone, rounded = 'rounded-full', play = true, start = true, delay = 0 }) => {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={`h-full w-full transition-colors duration-300 ${rounded} ${tone}`}
      initial={{ x: play ? '-100%' : `${percent - 100}%` }}
      animate={{ x: start ? `${percent - 100}%` : '-100%' }}
      transition={enter(DUR.fill, reduced ? 0 : delay)}
    />
  );
};

export const AnimatedBar = ({ value, tone = 'bg-neel-600', label, className = '', ...motionProps }) => {
  const percent = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2 overflow-hidden rounded-full bg-ink-100 ${className}`}
    >
      <BarFill percent={percent} tone={tone} {...motionProps} />
    </div>
  );
};

/* ---------- Status ---------- */

/** Colour, width and label move together when a status changes. Still when it does not. */
export const AnimatedBadge = ({ children, id, className = '', dotClass }) => {
  const node = useRef(null);
  const previous = useRef(null);
  const reduced = useReducedMotion();
  const [changed, setChanged] = useState(false);

  useLayoutEffect(() => {
    const width = node.current.offsetWidth;
    if (previous.current && previous.current.id !== id) {
      setChanged(true);
      if (!reduced && previous.current.width && node.current.animate) {
        node.current.animate([{ width: `${previous.current.width}px` }, { width: `${width}px` }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
      }
    }
    previous.current = { id, width };
  }, [id, reduced]);

  return (
    <span ref={node} className={`inline-flex items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold leading-none transition-colors duration-300 ${className}`}>
      {dotClass && <span className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${dotClass}`} />}
      <motion.span key={id} className="inline-flex items-center gap-1.5" initial={changed ? { opacity: 0, y: 7 } : false} animate={{ opacity: 1, y: 0 }} transition={enter()}>
        {children}
      </motion.span>
    </span>
  );
};

const STAGE_TONES = ['bg-sarson-400', 'bg-neel-500', 'bg-dhaan-500'];

/** The three stages as a track that fills yellow, then blue, then green. */
export const StatusTrack = ({ stage, className = '' }) => (
  <ol className={`grid grid-cols-3 gap-2 text-[13px] font-semibold ${className}`}>
    {STAGES.map((label, index) => (
      <li key={label}>
        <span className="mb-2 block h-1.5 overflow-hidden rounded-full bg-ink-100">
          <BarFill percent={stage >= index ? 100 : 0} tone={STAGE_TONES[Math.max(0, stage)]} />
        </span>
        <span className={`transition-colors duration-300 ${stage >= index ? '' : 'text-ink-400'}`}>{label === 'In Progress' ? 'In progress' : label}</span>
      </li>
    ))}
  </ol>
);

/** A tick that draws itself. */
export const DrawnCheck = ({ className = '', delay = 0, play = true, strokeWidth = 2 }) => {
  const reduced = useReducedMotion();
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">
      <motion.path
        d="M4 12l5 5L20 6"
        initial={reduced ? false : { pathLength: 0, opacity: 0 }}
        animate={play ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ pathLength: { duration: 0.3, delay, ease: EASE.enter }, opacity: { duration: 0.01, delay } }}
      />
    </svg>
  );
};

/** One soft wash of green over a row whose problem was just fixed. Parent must be positioned. */
export const Glow = ({ show }) => (show ? <span className="pointer-events-none absolute inset-0 animate-glow rounded-[inherit] bg-dhaan-200" aria-hidden="true" /> : null);

/** Pops when its number changes, so new items are noticed. */
export const PopBadge = ({ value, className = '', ...rest }) => (
  <motion.span key={value} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={SPRING} className={className} {...rest} />
);

/* ---------- Loading ---------- */

export const Skeleton = ({ className = '' }) => (
  <span className={`relative block overflow-hidden rounded-md bg-ink-100 ${className}`}>
    <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
  </span>
);

/** Placeholders fade out over the real content as it arrives. */
export const LoadSwap = ({ loading, skeleton, children, className = '' }) => (
  <div className={`relative ${className}`}>
    <AnimatePresence mode="popLayout" initial={false}>
      {loading ? (
        <motion.div key="skeleton" role="status" aria-label="Loading" className="w-full" exit={{ opacity: 0 }} transition={leave()}>{skeleton}</motion.div>
      ) : (
        <motion.div key="content" className="w-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={enter()}>{children}</motion.div>
      )}
    </AnimatePresence>
  </div>
);

/* ---------- Forms ---------- */

/** Content that opens and closes without a jump. */
export const Slide = ({ show, children, className = '' }) => (
  <AnimatePresence initial={false}>
    {show && (
      <motion.div
        className={`overflow-hidden ${className}`}
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1, transition: enter() }}
        exit={{ height: 0, opacity: 0, transition: leave() }}
      >
        {children}
      </motion.div>
    )}
  </AnimatePresence>
);

/**
 * A form that shows problems under each <Field> and shakes once when it cannot be sent.
 * onSubmit may return false (or a promise of it) to report a failure.
 */
export const Form = ({ onSubmit, children, ...rest }) => {
  const [scope, animateForm] = useAnimate();
  const reduced = useReducedMotion();
  const shake = () => {
    if (scope.current && !reduced) animateForm(scope.current, { x: [0, -7, 6, -4, 2, 0] }, { duration: 0.36, ease: 'easeOut' });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      shake();
      form.querySelector('input:invalid, select:invalid, textarea:invalid')?.focus();
      return;
    }
    if (await onSubmit(e) === false) shake();
  };
  return <form ref={scope} noValidate onSubmit={handleSubmit} {...rest}>{children}</form>;
};
