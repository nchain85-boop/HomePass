import { AlertTriangle, CheckCircle2, Clock, type LucideIcon } from 'lucide-react';
import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { EPC_COLOURS } from '../lib/constants';
import type { DueStatus, EpcRating, WarrantyStatus } from '../types/property';

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

/* ─── Buttons ─────────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm',
  secondary: 'bg-white text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
  danger: 'text-red-700 ring-1 ring-inset ring-red-200 bg-white hover:bg-red-50',
  amber: 'bg-amber-600 text-white hover:bg-amber-700 shadow-sm',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md';
  icon?: LucideIcon;
}

export function Button({ variant = 'secondary', size = 'md', icon: Icon, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50 disabled:pointer-events-none',
        size === 'sm' ? 'h-8 px-2.5 text-xs' : 'h-10 px-3.5 text-sm',
        BUTTON_VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {Icon && <Icon className={size === 'sm' ? 'size-3.5' : 'size-4'} aria-hidden />}
      {children}
    </button>
  );
}

/* ─── Form fields (render as text in read-only mode) ─────────────────── */

const INPUT_CLASS =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 ' +
  'focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20';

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
        <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</dt>
        <dd className={cx('mt-0.5 text-sm text-slate-900 whitespace-pre-line break-words', mono && 'font-mono text-[13px]', !value && 'text-slate-400')}>
          {value ? (display ?? value) : '—'}
        </dd>
      </div>
    );
  }
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          className={cx(INPUT_CLASS, 'resize-y', mono && 'font-mono')}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange?.(e.target.value)}
        />
      ) : (
        <input
          id={id}
          type={type}
          inputMode={type === 'number' ? 'decimal' : undefined}
          className={cx(INPUT_CLASS, mono && 'font-mono')}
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
        <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-sm text-slate-900">{display ?? value}</dd>
      </div>
    );
  }
  return (
    <div className={cx('min-w-0', className)}>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </label>
      <select id={id} className={INPUT_CLASS} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

/* ─── Badges ──────────────────────────────────────────────────────────── */

const DUE_META: Record<DueStatus, { label: string; className: string; icon: LucideIcon }> = {
  valid: { label: 'Valid', className: 'bg-teal-50 text-teal-800 ring-teal-600/25', icon: CheckCircle2 },
  'due-soon': { label: 'Due Soon', className: 'bg-amber-50 text-amber-800 ring-amber-600/30', icon: Clock },
  'action-needed': { label: 'Action Needed', className: 'bg-red-50 text-red-700 ring-red-600/25', icon: AlertTriangle },
};

export function StatusBadge({ status }: { status: DueStatus }) {
  const meta = DUE_META[status];
  const Icon = meta.icon;
  return (
    <span className={cx('status-badge inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset whitespace-nowrap', meta.className)}>
      <Icon className="size-3.5" aria-hidden />
      {meta.label}
    </span>
  );
}

const WARRANTY_META: Record<WarrantyStatus, { label: string; className: string }> = {
  active: { label: 'Under warranty', className: 'bg-teal-50 text-teal-800 ring-teal-600/25' },
  expiring: { label: 'Warranty expiring', className: 'bg-amber-50 text-amber-800 ring-amber-600/30' },
  expired: { label: 'Out of warranty', className: 'bg-slate-100 text-slate-600 ring-slate-400/30' },
  none: { label: 'No warranty info', className: 'bg-slate-50 text-slate-500 ring-slate-300/40' },
};

export function WarrantyBadge({ status }: { status: WarrantyStatus }) {
  const meta = WARRANTY_META[status];
  return (
    <span className={cx('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap', meta.className)}>
      {meta.label}
    </span>
  );
}

export function EpcBadge({ rating, score, size = 'md' }: { rating: EpcRating; score?: number; size?: 'sm' | 'md' }) {
  const dark = rating === 'A' || rating === 'B' || rating === 'G';
  return (
    <span
      className={cx('epc-badge inline-flex items-center gap-1.5 rounded-md font-bold', size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2.5 py-1 text-sm')}
      style={{ backgroundColor: EPC_COLOURS[rating], color: dark ? '#FFFFFF' : '#0F172A' }}
    >
      EPC {rating}
      {score ? <span className="font-mono font-medium opacity-80">{score}</span> : null}
    </span>
  );
}

/* ─── Layout helpers ──────────────────────────────────────────────────── */

export function SectionHeader({ icon: Icon, eyebrow, title, subtitle, actions }: { icon: LucideIcon; eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-slate-900 text-teal-300">
          <Icon className="size-5" aria-hidden />
        </span>
        <div>
          {eyebrow && <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">{eyebrow}</p>}
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl">{title}</h2>
          {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('rounded-xl border border-slate-200 bg-white', className)}>{children}</div>;
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
      <Icon className="mx-auto size-6 text-slate-400" aria-hidden />
      <p className="mt-2 text-sm font-medium text-slate-700">{title}</p>
      {children && <div className="mt-1 text-sm text-slate-500">{children}</div>}
    </div>
  );
}
