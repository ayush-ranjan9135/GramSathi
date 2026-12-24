import React, { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { LuAlertTriangle, LuSearch, LuX } from 'react-icons/lu';
import {
  AnimatedBadge, AnimatedBar, BarFill, CountUp, DrawnCheck, DUR, GLIDE, Skeleton, Slide, enter, leave, useMedia,
} from '../motion';
import EmptyArt from './EmptyArt';

export { Skeleton };

/* ---------- Buttons ---------- */

// Written out in full so Tailwind can find them
const BUTTONS = {
  primary: 'btn-primary', accent: 'btn-accent', success: 'btn-success', danger: 'btn-danger', secondary: 'btn-secondary',
  quiet: 'btn-quiet', 'quiet-danger': 'btn-quiet-danger', 'outline-light': 'btn-outline-light',
};
const BUTTON_SIZES = { sm: 'btn-sm', lg: 'btn-lg' };

/**
 * The one button. Pass `status` (idle, loading, done) with a `busyLabel` and it swaps between label,
 * spinner and tick inside a fixed width, because all three are always laid out.
 */
export const Button = forwardRef(({
  as: Tag = 'button', variant = 'primary', size, status = 'idle', busyLabel, disabled, className = '', children, ...props
}, ref) => {
  const isButton = Tag === 'button';
  const working = status !== 'idle';
  const layer = (name) => `col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-all duration-hover ease-enter ${status === name ? '' : 'invisible scale-90 opacity-0'}`;
  return (
    <Tag
      ref={ref}
      {...(isButton ? { type: 'button', disabled: disabled || working } : {})}
      data-status={working ? status : undefined}
      aria-busy={status === 'loading' || undefined}
      className={`btn ${BUTTONS[variant]} ${BUTTON_SIZES[size] || ''} ${className}`}
      {...props}
    >
      {busyLabel === undefined ? children : (
        <span className="grid place-items-center">
          <span className={layer('idle')}>{children}</span>
          <span className={layer('loading')}>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />{busyLabel}
          </span>
          <span className={layer('done')}>{status === 'done' && <DrawnCheck className="text-xl" strokeWidth={3} />}<span className="sr-only">Done</span></span>
        </span>
      )}
    </Tag>
  );
});
Button.displayName = 'Button';

export const SubmitButton = (props) => <Button type="submit" {...props} />;

/* ---------- Page structure ---------- */

export const Page = ({ children, narrow = false }) => (
  <main className={`mx-auto w-full px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-10 ${narrow ? 'max-w-4xl' : 'max-w-[1240px]'}`}>
    {children}
  </main>
);

export const PageHeader = ({ title, description, action }) => (
  <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
    <div>
      <h1 className="text-[32px] font-bold leading-tight tracking-[-0.015em] sm:text-[36px]">{title}</h1>
      {description && <p className="mt-1 text-ink-500">{description}</p>}
    </div>
    {action}
  </header>
);

/** The one surface. `interactive` adds the lift, and is only for cards that can be clicked. */
export const Card = ({ as: Tag = 'section', title, action, interactive = false, children, className = '', bodyClass = 'p-5 sm:p-6' }) => (
  <Tag className={`card ${interactive ? 'lift' : ''} ${className}`}>
    {title && (
      <div className="flex min-h-[60px] items-center justify-between gap-4 border-b border-ink-100 px-5 py-3 sm:px-6">
        <h2 className="text-xl font-semibold">{title}</h2>
        {action}
      </div>
    )}
    <div className={bodyClass}>{children}</div>
  </Tag>
);

/** A row of related figures that share one surface. items: [{ label, value, format, dot }] */
export const StatRow = ({ items, loading, intro = true }) => (
  <dl className="card mb-6 grid grid-cols-2 overflow-hidden lg:flex">
    {items.map(({ label, value, format, dot }, index) => (
      <div
        key={label}
        className={`-ml-px -mt-px flex-1 border-l border-t border-ink-100 px-5 py-4 sm:px-6 sm:py-5 ${
          items.length % 2 && index === items.length - 1 ? 'col-span-2' : ''
        }`}
      >
        <dt className="flex items-center gap-2 text-sm font-medium text-ink-500">
          {dot && <span className={`h-2 w-2 rounded-full ${dot}`} />}
          {label}
        </dt>
        <dd className="mt-1 h-[26px] font-display text-[26px] font-bold leading-none tracking-[-0.01em] sm:h-8 sm:text-[32px]">
          {loading ? <Skeleton className={`h-full ${format ? 'w-32' : 'w-12'}`} /> : <CountUp value={value} format={format} play={intro} delay={index * 0.05} />}
        </dd>
      </div>
    ))}
  </dl>
);

/* ---------- Badges ---------- */

const TONES = {
  neutral: 'bg-ink-100 text-ink-700',
  neel: 'bg-neel-100 text-neel-700',
  sarson: 'bg-sarson-100 text-sarson-800',
  dhaan: 'bg-dhaan-100 text-dhaan-700',
  laal: 'bg-laal-100 text-laal-700',
};
const DOTS = {
  neutral: 'bg-ink-400', neel: 'bg-neel-500', sarson: 'bg-sarson-500', dhaan: 'bg-dhaan-500', laal: 'bg-laal-500',
};
const STATUS_TONE = {
  Pending: 'sarson', Assigned: 'neel', 'In Progress': 'neel', Resolved: 'dhaan', Rejected: 'laal',
  Planned: 'neutral', Ongoing: 'neel', Completed: 'dhaan', Delayed: 'laal',
  Upcoming: 'neel', Today: 'dhaan', Past: 'neutral',
};

export const Badge = ({ tone = 'neutral', dot = false, id, children }) => (
  <AnimatedBadge id={id} className={TONES[tone]} dotClass={dot && DOTS[tone]}>{children}</AnimatedBadge>
);

export const StatusBadge = ({ status }) => <Badge dot id={status} tone={STATUS_TONE[status]}>{status}</Badge>;

export const PriorityLabel = ({ priority }) => (
  <span className={`whitespace-nowrap text-[13px] font-semibold ${priority === 'High' ? 'text-laal-600' : 'text-ink-500'}`}>
    {priority} priority
  </span>
);

/* ---------- Forms ---------- */

/**
 * Label, control, hint and error. Browser validation messages are caught here and slid open under the control;
 * pass `error` for messages of your own.
 */
export const Field = ({ label, hint, error, action, className = '', children }) => {
  const [message, setMessage] = useState('');
  const box = useRef(null);
  const id = useId();
  const shown = error || message;
  // Keeps the last words on screen while the message slides shut
  const last = useRef('');
  if (shown) last.current = shown;

  useEffect(() => {
    const control = box.current.querySelector('input, select, textarea');
    if (!control) return;
    if (shown) {
      control.setAttribute('aria-invalid', 'true');
      control.setAttribute('aria-describedby', id);
    } else {
      control.removeAttribute('aria-invalid');
      control.removeAttribute('aria-describedby');
    }
  }, [shown, id]);

  return (
    <div
      ref={box}
      className={`relative ${className}`}
      onInvalidCapture={(e) => { e.preventDefault(); setMessage(e.target.validationMessage); }}
      onInput={(e) => message && setMessage(e.target.validity.valid ? '' : e.target.validationMessage)}
      onChange={(e) => message && e.target.validity?.valid && setMessage('')}
    >
      <label className="block">
        <span className="field-label">{label}</span>
        {children}
        {hint && <span className="mt-1.5 block text-[13px] text-ink-500">{hint}</span>}
      </label>
      {action && <span className="absolute right-0 top-0 text-sm">{action}</span>}
      <Slide show={Boolean(shown)}><p id={id} role="alert" className="pt-1.5 text-[13px] font-medium text-laal-600">{last.current}</p></Slide>
    </div>
  );
};

export const Select = ({ options, ...props }) => (
  <select className="input" {...props}>
    {options.map((option) => {
      const { value, label } = typeof option === 'string' ? { value: option, label: option } : option;
      return <option key={value} value={value}>{label}</option>;
    })}
  </select>
);

const toOption = (option) => (typeof option === 'string' ? { value: option, label: option } : option);

/** A filter that opens from its own button. Works with arrows, Home, End, Enter, Escape and typing the first letter. */
export const FilterMenu = ({ label, value, options, onChange }) => {
  const items = options.map(toOption);
  const selected = Math.max(0, items.findIndex((item) => item.value === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selected);
  const root = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => !root.current.contains(e.target) && setOpen(false);
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const show = () => { setActive(selected); setOpen(true); };
  const choose = (index) => { onChange(items[index].value); setOpen(false); };

  const onKeyDown = (e) => {
    const last = items.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    const move = { ArrowDown: Math.min(last, active + 1), ArrowUp: Math.max(0, active - 1), Home: 0, End: last }[e.key];
    if (move !== undefined) { e.preventDefault(); setActive(move); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1) {
      const starts = (item) => item.label.toLowerCase().startsWith(e.key.toLowerCase());
      const after = items.findIndex((item, index) => index > active && starts(item));
      const found = after >= 0 ? after : items.findIndex(starts);
      if (found >= 0) setActive(found);
    }
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className="input select-face truncate text-left"
      >
        {items[selected].label}
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={id}
            role="listbox"
            aria-label={label}
            className="absolute right-0 top-full z-20 mt-1.5 min-w-full origin-top rounded-xl border border-ink-200 bg-white p-1.5 shadow-float"
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: enter(DUR.hover) }}
            exit={{ opacity: 0, scale: 0.98, transition: leave(DUR.press) }}
          >
            {items.map((item, index) => (
              // eslint-disable-next-line jsx-a11y/click-events-have-key-events
              <li
                key={item.value}
                id={`${id}-${index}`}
                role="option"
                aria-selected={index === selected}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(index)}
                className={`relative flex min-h-[38px] cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-lg px-3 text-[15px] transition-colors duration-hover ${
                  index === active ? 'text-neel-700' : 'text-ink-700'
                } ${index === selected ? 'font-semibold' : ''}`}
              >
                {index === active && <motion.span layoutId={`${id}-highlight`} className="absolute inset-0 rounded-lg bg-neel-50" transition={GLIDE} />}
                <span className="relative z-10">{item.label}</span>
                {index === selected && <DrawnCheck className="relative z-10 text-base text-neel-600" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

export const Toolbar = ({ search, onSearch, placeholder, children }) => (
  <div className="mb-5 flex flex-col gap-3 sm:flex-row">
    {onSearch && (
      <div className="group relative flex-1">
        <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-ink-400 transition-colors duration-hover group-focus-within:text-neel-600" aria-hidden="true" />
        <input
          type="search"
          aria-label={placeholder}
          placeholder={placeholder}
          className="input pl-11"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
    )}
    <div className="grid grid-cols-2 gap-3 sm:flex [&>*:only-child]:col-span-2 sm:[&>*]:w-48">{children}</div>
  </div>
);

/* ---------- States ---------- */

/** Placeholder card. Pages pass the shape of their real content as children. */
export const SkeletonCards = ({ count = 3, className = 'space-y-4', children }) => (
  <div className={className}>
    {Array.from({ length: count }, (_, index) => <div key={index} className="card p-5 sm:p-6">{children}</div>)}
  </div>
);

export const EmptyState = ({ art, title, children, action, bare = false }) => (
  <div className={`flex flex-col items-center px-6 text-center ${bare ? 'py-6' : 'card py-14'}`}>
    <div className={bare ? '-mb-1 scale-[.8]' : 'mb-3'}><EmptyArt name={art} /></div>
    <h3 className="text-xl font-semibold">{title}</h3>
    <p className="mt-1 max-w-sm text-ink-500">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const ErrorState = ({ what, onRetry, bare }) => (
  <EmptyState art="error" bare={bare} title={`Couldn't load ${what}`} action={<Button variant="secondary" onClick={onRetry}>Try again</Button>}>
    Check your internet connection, then try again.
  </EmptyState>
);

/* ---------- Data display ---------- */

export const Progress = AnimatedBar;

/** Ranked horizontal bars: one hue, every value labelled. Pointing at one quiets the rest and adds its share. data: [{ label, value }] */
export const BarList = ({ data, format, empty = 'Nothing to show yet.', tone = 'bg-neel-500', intro = true, start = true }) => {
  if (!data.length) return <p className="py-6 text-center text-ink-500">{empty}</p>;
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const max = sorted[0].value || 1;
  const total = sorted.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <ul className="group/bars -my-2">
      {sorted.map(({ label, value }, index) => (
        <li key={label} className="group/bar py-2 transition-opacity duration-hover hover:!opacity-100 group-hover/bars:opacity-40">
          <div className="mb-1.5 flex items-baseline gap-4 text-sm">
            <span className="flex-1 font-medium text-ink-700">{label}</span>
            <span className="text-[13px] text-ink-500 opacity-0 transition-opacity duration-hover group-hover/bar:opacity-100">{Math.round((value / total) * 100)}% of total</span>
            <span className="font-semibold"><CountUp value={value} format={format} play={intro} start={start} delay={index * 0.06} /></span>
          </div>
          <div className="h-2.5 overflow-hidden transition-[filter] duration-hover group-hover/bar:brightness-90">
            <BarFill percent={Math.max(1.5, (value / max) * 100)} tone={tone} rounded="rounded-r" play={intro} start={start} delay={index * 0.06} />
          </div>
        </li>
      ))}
    </ul>
  );
};

/* ---------- Dialogs ---------- */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea';

/** Stops the page behind from scrolling, without the jump a vanishing scrollbar would cause. */
const lockScroll = () => {
  const { style } = document.body;
  const previous = [style.overflow, style.paddingRight];
  const gap = window.innerWidth - document.documentElement.clientWidth;
  style.overflow = 'hidden';
  if (gap > 0) style.paddingRight = `${gap}px`;
  return () => { [style.overflow, style.paddingRight] = previous; };
};

/** Grows from the centre on a computer and slides up as a sheet on a phone. Render it inside <AnimatePresence>. */
export const AnimatedModal = ({ title, onClose, children, footer, size = 'max-w-xl', role = 'dialog' }) => {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  // Everything is handed back as soon as closing starts, not when its animation ends
  const present = useIsPresent();
  const wide = useMedia('(min-width: 640px)');
  const away = wide ? { opacity: 0, scale: 0.96, y: 10 } : { opacity: 1, y: '100%' };

  useEffect(() => {
    if (!present) return undefined;
    const opener = document.activeElement;
    const unlock = lockScroll();
    const first = panel.current.querySelector('[data-autofocus]') || panel.current.querySelector('input, select, textarea') || panel.current;
    first.focus({ preventScroll: true });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab') return;
      const nodes = panel.current.querySelectorAll(FOCUSABLE);
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && (document.activeElement === nodes[0] || document.activeElement === panel.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        nodes[0]?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlock();
      opener?.focus?.({ preventScroll: true });
    };
  }, [present]);

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6 ${present ? '' : 'pointer-events-none'}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        className="pointer-events-none absolute inset-0 bg-neel-950/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: enter() }}
        exit={{ opacity: 0, transition: leave() }}
      />
      <motion.div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-white shadow-float outline-none sm:rounded-2xl ${size}`}
        initial={away}
        animate={{ opacity: 1, scale: 1, y: 0, transition: enter() }}
        exit={{ ...away, transition: leave() }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-4 pl-6 pr-4">
          <h2 className="pt-1.5 text-2xl font-semibold leading-tight">{title}</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <LuX className="text-xl" />
          </button>
        </div>
        <div className="overflow-y-auto overflow-x-hidden px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-ink-100 px-6 py-4">{footer}</div>}
      </motion.div>
    </div>,
    document.body
  );
};

export const ConfirmDialog = ({ title, children, confirmLabel, onConfirm, onCancel }) => (
  <AnimatedModal
    title={title}
    role="alertdialog"
    size="max-w-md"
    onClose={onCancel}
    footer={
      <>
        <Button variant="secondary" data-autofocus onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </>
    }
  >
    <div className="flex gap-4">
      <LuAlertTriangle className="mt-0.5 shrink-0 text-2xl text-laal-500" aria-hidden="true" />
      <p className="text-ink-600">{children}</p>
    </div>
  </AnimatedModal>
);
