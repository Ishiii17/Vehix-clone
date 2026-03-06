/**
 * Vehix shared utility library
 * Date formatting, price calculations, status helpers, string utilities
 */

// ─── Date Formatting ─────────────────────────────────────────────────────────

/** Formats an ISO date string to "Jan 1, 2025" */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** Formats a date+time string to "Jan 1, 2025, 2:30 PM" */
export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

/** Formats a date range to "Jan 1 – Jan 5, 2025" */
export function formatDateRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return '—';
  const sameYear = s.getFullYear() === e.getFullYear();
  const startStr = s.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
  const endStr = e.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${startStr} – ${endStr}`;
}

/** Returns the number of days between two dates (inclusive). */
export function getDaysBetween(start: string | Date, end: string | Date): number {
  const s = typeof start === 'string' ? new Date(start) : start;
  const e = typeof end === 'string' ? new Date(end) : end;
  const diffMs = Math.abs(e.getTime() - s.getTime());
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24)) + 1;
}

/** Returns true if the given date string is in the past. */
export function isDateExpired(dateStr: string): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

// ─── Price / Currency ─────────────────────────────────────────────────────────

/** Formats a number as Philippine Peso: ₱1,500 */
export function peso(n: number): string {
  return `₱${n.toLocaleString()}`;
}

/** Returns the discounted price given a base price, discount type, and value. */
export function calcDiscount(
  basePrice: number,
  discountType: 'percentage' | 'fixed',
  discountValue: number,
): number {
  if (discountType === 'percentage') {
    return Math.max(0, basePrice - (basePrice * discountValue) / 100);
  }
  return Math.max(0, basePrice - discountValue);
}

/** Returns total rental cost (days × daily rate, minus optional discount amount). */
export function calcRentalTotal(dailyRate: number, days: number, discountAmount = 0): number {
  return Math.max(0, dailyRate * days - discountAmount);
}

// ─── Status Helpers ───────────────────────────────────────────────────────────

/** Tailwind class map for common booking/fleet/voucher statuses. */
export const STATUS_STYLES: Record<string, string> = {
  // Green — positive / active
  active:      'bg-green-100 text-green-700 border border-green-200',
  available:   'bg-green-100 text-green-700 border border-green-200',
  approved:    'bg-green-100 text-green-700 border border-green-200',
  completed:   'bg-green-100 text-green-700 border border-green-200',
  passed:      'bg-green-100 text-green-700 border border-green-200',
  verified:    'bg-green-100 text-green-700 border border-green-200',
  // Yellow — in progress / pending
  pending:     'bg-yellow-100 text-yellow-700 border border-yellow-200',
  upcoming:    'bg-blue-100 text-blue-700 border border-blue-200',
  // Red — negative / inactive
  cancelled:   'bg-red-100 text-red-700 border border-red-200',
  rejected:    'bg-red-100 text-red-700 border border-red-200',
  failed:      'bg-red-100 text-red-700 border border-red-200',
  expired:     'bg-red-100 text-red-700 border border-red-200',
  unavailable: 'bg-red-100 text-red-700 border border-red-200',
  // Orange — caution
  maintenance: 'bg-orange-100 text-orange-700 border border-orange-200',
  disabled:    'bg-orange-100 text-orange-700 border border-orange-200',
  // Gray — neutral / unknown
  not_uploaded: 'bg-gray-100 text-gray-500 border border-gray-200',
};

/** Normalizes a DB status string to a display label: 'pending_review' → 'Pending Review' */
export function getStatusLabel(status: string): string {
  if (!status) return '—';
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Returns Tailwind classes for a status badge, falling back to gray. */
export function getStatusStyle(status: string): string {
  const key = (status ?? '').toLowerCase().trim();
  return STATUS_STYLES[key] ?? 'bg-gray-100 text-gray-600 border border-gray-200';
}

// ─── String Helpers ───────────────────────────────────────────────────────────

/** Capitalizes the first letter of a string. */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/** Truncates a string to maxLength and appends ellipsis if needed. */
export function truncate(str: string, maxLength: number): string {
  if (!str || str.length <= maxLength) return str;
  return `${str.slice(0, maxLength)}…`;
}

/** Combines first and last name into a full name string. */
export function fullName(firstName: string, lastName: string): string {
  return `${firstName ?? ''} ${lastName ?? ''}`.trim();
}

// ─── Class Name Joiner ────────────────────────────────────────────────────────

/** Joins class names, filtering out falsy values. Lightweight clsx alternative. */
export function clsx(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
