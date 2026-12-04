import type { DueStatus, WarrantyStatus } from '../types/property';

const DAY_MS = 86_400_000;

/** Days before a due date at which an item turns "Due Soon". */
export const DUE_SOON_DAYS = 60;
/** Days before expiry at which a warranty is flagged as expiring. */
export const WARRANTY_SOON_DAYS = 90;

function toLocalIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIso(iso: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function todayIso(): string {
  return toLocalIso(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = parseIso(iso) ?? new Date();
  d.setDate(d.getDate() + days);
  return toLocalIso(d);
}

export function addMonths(iso: string, months: number): string {
  const d = parseIso(iso) ?? new Date();
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return toLocalIso(d);
}

/** Whole days from today until `iso` (negative when in the past). */
export function daysUntil(iso: string): number | null {
  const target = parseIso(iso);
  if (!target) return null;
  const today = parseIso(todayIso())!;
  return Math.round((target.getTime() - today.getTime()) / DAY_MS);
}

export function formatDate(iso: string, fallback = '—'): string {
  const d = parseIso(iso);
  if (!d) return fallback;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function relativeDue(iso: string): string {
  const days = daysUntil(iso);
  if (days === null) return 'No renewal required';
  if (days === 0) return 'Due today';
  if (days < 0) return `Overdue by ${plural(-days, 'day')}`;
  if (days < 60) return `Due in ${plural(days, 'day')}`;
  const months = Math.round(days / 30.4);
  return months < 24 ? `Due in ${plural(months, 'month')}` : `Due in ${plural(Math.round(months / 12), 'year')}`;
}

function plural(n: number, unit: string): string {
  return `${n} ${unit}${n === 1 ? '' : 's'}`;
}

export function dueStatus(nextDue: string): DueStatus {
  const days = daysUntil(nextDue);
  if (days === null) return 'valid';
  if (days < 0) return 'action-needed';
  if (days <= DUE_SOON_DAYS) return 'due-soon';
  return 'valid';
}

export function warrantyStatus(expiry: string): WarrantyStatus {
  const days = daysUntil(expiry);
  if (days === null) return 'none';
  if (days < 0) return 'expired';
  if (days <= WARRANTY_SOON_DAYS) return 'expiring';
  return 'active';
}

export function formatCurrency(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—';
  return value.toLocaleString('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
}
