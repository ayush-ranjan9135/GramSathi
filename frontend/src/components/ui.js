import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { LuAlertTriangle, LuSearch, LuX } from 'react-icons/lu';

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

export const Card = ({ title, action, children, className = '', bodyClass = 'p-5 sm:p-6' }) => (
  <section className={`card ${className}`}>
    {title && (
      <div className="flex min-h-[60px] items-center justify-between gap-4 border-b border-ink-100 px-5 py-3 sm:px-6">
        <h2 className="text-xl font-semibold">{title}</h2>
        {action}
      </div>
    )}
    <div className={bodyClass}>{children}</div>
  </section>
);

/** A row of related figures that share one surface. items: [{ label, value, dot }] */
export const StatRow = ({ items, loading }) => (
  <dl className="card mb-6 grid grid-cols-2 overflow-hidden lg:flex">
    {items.map(({ label, value, dot }, index) => (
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
        <dd className="mt-1 font-display text-[26px] font-bold leading-none sm:text-[32px] tracking-[-0.01em]">
          {loading ? <Skeleton className="mt-2 h-7 w-14" /> : value}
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

export const Badge = ({ tone = 'neutral', dot = false, children }) => (
  <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-semibold leading-none ${TONES[tone]}`}>
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} />}
    {children}
  </span>
);

export const StatusBadge = ({ status }) => <Badge dot tone={STATUS_TONE[status]}>{status}</Badge>;

export const PriorityLabel = ({ priority }) => (
  <span className={`whitespace-nowrap text-[13px] font-semibold ${priority === 'High' ? 'text-laal-600' : 'text-ink-500'}`}>
    {priority} priority
  </span>
);

/* ---------- Forms ---------- */

export const Field = ({ label, hint, className = '', children }) => (
  <label className={`block ${className}`}>
    <span className="field-label">{label}</span>
    {children}
    {hint && <span className="mt-1.5 block text-[13px] text-ink-500">{hint}</span>}
  </label>
);

export const Select = ({ options, ...props }) => (
  <select className="input" {...props}>
    {options.map((option) => {
      const { value, label } = typeof option === 'string' ? { value: option, label: option } : option;
      return <option key={value} value={value}>{label}</option>;
    })}
  </select>
);

export const Toolbar = ({ search, onSearch, placeholder, children }) => (
  <div className="mb-5 flex flex-col gap-3 sm:flex-row">
    {onSearch && (
      <div className="relative flex-1">
        <LuSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-ink-400" aria-hidden="true" />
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
    <div className="grid grid-cols-2 gap-3 sm:flex [&>select:only-child]:col-span-2 sm:[&>select]:w-44">{children}</div>
  </div>
);

export const SubmitButton = ({ busy, busyLabel, children, className = 'btn-primary' }) => (
  <button type="submit" disabled={busy} className={`btn ${className}`}>
    {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
    {busy ? busyLabel : children}
  </button>
);

/* ---------- States ---------- */

export const Skeleton = ({ className = '' }) => (
  <span className={`relative block overflow-hidden rounded-md bg-ink-100 ${className}`}>
    <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent" />
  </span>
);

export const SkeletonList = ({ count = 3, className = 'space-y-4' }) => (
  <div className={className} role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, index) => (
      <div key={index} className="card p-6">
        <Skeleton className="h-5 w-2/5" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-3/4" />
      </div>
    ))}
  </div>
);

export const EmptyState = ({ icon: Icon, title, children, action, bare = false }) => (
  <div className={`flex flex-col items-center px-6 text-center ${bare ? 'py-8' : 'card py-16'}`}>
    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-neel-50 text-2xl text-neel-600">
      <Icon aria-hidden="true" />
    </span>
    <h3 className="text-xl font-semibold">{title}</h3>
    <p className="mt-1 max-w-sm text-ink-500">{children}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/* ---------- Data display ---------- */

export const Progress = ({ value, tone = 'bg-neel-600', label, className = '' }) => {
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
      <div className={`h-full rounded-full transition-[width] duration-700 ${tone}`} style={{ width: `${percent}%` }} />
    </div>
  );
};

/** Ranked horizontal bars: one hue, every value labelled. data: [{ label, value }] */
export const BarList = ({ data, format = (value) => value, empty = 'Nothing to show yet.', tone = 'bg-neel-500' }) => {
  if (!data.length) return <p className="py-6 text-center text-ink-500">{empty}</p>;
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const max = sorted[0].value || 1;
  const total = sorted.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <ul className="space-y-4">
      {sorted.map(({ label, value }) => (
        <li key={label} title={`${label}: ${format(value)} (${Math.round((value / total) * 100)}% of total)`} className="group">
          <div className="mb-1.5 flex justify-between gap-4 text-sm">
            <span className="font-medium text-ink-700">{label}</span>
            <span className="font-semibold tabular-nums">{format(value)}</span>
          </div>
          <div className="h-2.5">
            <div
              className={`h-full rounded-r transition-[width,filter] duration-700 group-hover:brightness-90 ${tone}`}
              style={{ width: `${Math.max(1.5, (value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
};

/* ---------- Dialogs ---------- */

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea';

export const Modal = ({ title, onClose, children, footer, size = 'max-w-xl', role = 'dialog' }) => {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const opener = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const first = panel.current.querySelector('[data-autofocus]') || panel.current.querySelector('input, select, textarea') || panel.current;
    first.focus();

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
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-end justify-center bg-neel-950/50 sm:items-center sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role={role}
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`flex max-h-[92dvh] w-full animate-rise-in flex-col rounded-t-2xl bg-white shadow-float outline-none sm:rounded-2xl ${size}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-ink-100 py-4 pl-6 pr-4">
          <h2 className="pt-1.5 text-2xl font-semibold leading-tight">{title}</h2>
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close">
            <LuX className="text-xl" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-ink-100 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export const ConfirmDialog = ({ title, children, confirmLabel, onConfirm, onCancel }) => (
  <Modal
    title={title}
    role="alertdialog"
    size="max-w-md"
    onClose={onCancel}
    footer={
      <>
        <button type="button" data-autofocus onClick={onCancel} className="btn btn-secondary">Cancel</button>
        <button type="button" onClick={onConfirm} className="btn btn-danger">{confirmLabel}</button>
      </>
    }
  >
    <div className="flex gap-4">
      <LuAlertTriangle className="mt-0.5 shrink-0 text-2xl text-laal-500" aria-hidden="true" />
      <p className="text-ink-600">{children}</p>
    </div>
  </Modal>
);
