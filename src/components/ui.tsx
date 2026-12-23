import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { EPC_COLOURS } from '../lib/constants';
import type { DueStatus, EpcRating, WarrantyStatus } from '../types/property';

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/* ─── Buttons ─────────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-slate-900 text-white hover:bg-teal-700 active:bg-teal-800',
  secondary: 'bg-white text-slate-900 ring-1 ring-inset ring-line-strong hover:ring-slate-900 hover:bg-slate-50',
  ghost: 'text-slate-700 underline-offset-4 hover:text-slate-900 hover:underline',
  danger: 'text-red-700 ring-1 ring-inset ring-red-300 bg-white hover:bg-red-50 hover:ring-red-500',
  amber: 'bg-amber-600 text-white hover:bg-amber-700 active:bg-amber-800',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
}

export function Button({ variant = 'secondary', size = 'md', className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[4px] font-medium transition-[background-color,color,box-shadow] duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:pointer-events-none disabled:opacity-45',
        size === 'sm' ? 'min-h-9 px-3 text-[13px]' : 'min-h-11 px-4 text-[15px]',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ─── Form fields (render as text in read-only mode) ─────────────────── */

const INPUT_CLASS =
  'w-full rounded-[3px] border border-line-strong bg-white px-3 py-2 text-[15px] text-slate-900 placeholder:text-slate-500 ' +
  'transition-[border-color,box-shadow] duration-150 hover:border-slate-500 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';

const LABEL_CLASS = 'block text-[13px] leading-5 text-slate-600';

interface FieldProps {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  editable: boolean;
  type?: 'text' | 'date' | 'tel' | 'url' | 'email' | 'number';
  multiline?: boolean;
  placeholder?: string;
  mono?: boolean;
  className?: string;
  /** Text shown in read-only mode instead of the raw value. */
  display?: ReactNode;
}

export function Field({ label, value, onChange, editable, type = 'text', multiline, placeholder, mono, className, display }: FieldProps) {
  const id = useId();
  if (!editable) {
    return (
      <div className={cx('min-w-0', className)}>
        <dt className={LABEL_CLASS}>{label}</dt>
        <dd className={cx('mt-0.5 text-[15px] leading-6 text-slate-900 whitespace-pre-line break-words', mono && 'tracking-tight', !value && 'text-slate-500')}>
          {value ? (display ?? value) : 'Not recorded'}
        </dd>
      </div>
    );
  }
  const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className={cx(LABEL_CLASS, 'mb-1')}>
        {label}
      </label>
      {multiline ? (
        <textarea id={id} name={name} rows={3} className={cx(INPUT_CLASS, 'resize-y leading-6')} value={value} placeholder={placeholder} onChange={(e) => onChange?.(e.target.value)} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          autoComplete="off"
          spellCheck={type === 'text' ? undefined : false}
          inputMode={type === 'number' ? 'decimal' : undefined}
          className={INPUT_CLASS}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
        />
      )}
    </div>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  editable: boolean;
  className?: string;
  display?: ReactNode;
}

export function SelectField<T extends string>({ label, value, options, onChange, editable, className, display }: SelectFieldProps<T>) {
  const id = useId();
  if (!editable) {
    return (
      <div className={cx('min-w-0', className)}>
        <dt className={LABEL_CLASS}>{label}</dt>
        <dd className="mt-0.5 text-[15px] leading-6 text-slate-900">{display ?? value}</dd>
      </div>
    );
  }
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className={cx(LABEL_CLASS, 'mb-1')}>
        {label}
      </label>
      <select id={id} className={cx(INPUT_CLASS, 'cursor-pointer')} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ─── Status marks ────────────────────────────────────────────────────── */

const DUE_META: Record<DueStatus, { label: string; className: string }> = {
  valid: { label: 'Valid', className: 'text-teal-700' },
  'due-soon': { label: 'Due soon', className: 'text-amber-800' },
  'action-needed': { label: 'Action needed', className: 'text-red-700' },
};

/**
 * Shape + word, so status never relies on colour alone: a full disc when
 * valid, a half-filled disc when due soon, a solid triangle when overdue.
 */
function StatusMark({ status }: { status: DueStatus }) {
  return (
    <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden focusable="false">
      {status === 'valid' && <circle cx="6" cy="6" r="5" fill="currentColor" />}
      {status === 'due-soon' && (
        <>
          <circle cx="6" cy="6" r="4.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6 1.6a4.4 4.4 0 0 1 0 8.8z" fill="currentColor" />
        </>
      )}
      {status === 'action-needed' && <path d="M6 0.8 11.4 11H0.6z" fill="currentColor" />}
    </svg>
  );
}

export function StatusBadge({ status }: { status: DueStatus }) {
  const meta = DUE_META[status];
  return (
    <span className={cx('status-badge inline-flex items-center gap-2 text-[13px] font-semibold whitespace-nowrap', meta.className)}>
      <StatusMark status={status} />
      {meta.label}
    </span>
  );
}

const WARRANTY_META: Record<WarrantyStatus, { label: string; className: string }> = {
  active: { label: 'Under warranty', className: 'text-teal-700' },
  expiring: { label: 'Warranty ending soon', className: 'text-amber-800' },
  expired: { label: 'Out of warranty', className: 'text-slate-500' },
  none: { label: 'No warranty recorded', className: 'text-slate-500' },
};

export function WarrantyBadge({ status }: { status: WarrantyStatus }) {
  const meta = WARRANTY_META[status];
  return <span className={cx('text-[13px] font-medium whitespace-nowrap', meta.className)}>{meta.label}</span>;
}

/** The EPC band in its official colour, like the bar on a real certificate. */
export function EpcBadge({ rating, score, size = 'md' }: { rating: EpcRating; score?: number; size?: 'sm' | 'md' }) {
  const dark = rating === 'A' || rating === 'B' || rating === 'G';
  return (
    <span
      className={cx('epc-badge inline-flex items-center gap-1.5 font-bold', size === 'sm' ? 'px-1.5 py-px text-[13px]' : 'py-0.5 pl-2 pr-3 text-[15px]')}
      style={{ backgroundColor: EPC_COLOURS[rating], color: dark ? '#FFFFFF' : '#0F172A', clipPath: 'polygon(0 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 0 100%)' }}
    >
      {rating}
      {score ? <span className="font-medium opacity-85">{score}</span> : null}
    </span>
  );
}

/* ─── Layout helpers ──────────────────────────────────────────────────── */

export function SectionHeader({ id, title, subtitle, actions }: { id?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-t-2 border-slate-900 pt-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className="type-wide text-[22px] font-semibold leading-tight text-slate-900 sm:text-[26px]">
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-[15px] leading-6 text-slate-600">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-[3px] border border-line bg-white', className)}>{children}</div>;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-line-strong px-4 py-8 text-center">
      <p className="text-[15px] font-medium text-slate-800">{title}</p>
      {children && <div className="mt-1 text-sm text-slate-600">{children}</div>}
    </div>
  );
}
