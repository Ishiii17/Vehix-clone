// Analytics Types & Helpers

import { DateRangeValue } from '../../components/dashboard/DateRangePicker';

// ─── Helpers ────────────────────────────────────────────────

export const peso = (n: number) => `₱${n.toLocaleString()}`;

// ─── Date Range Utilities ───────────────────────────────────

export function getDateRangeLabel(range: DateRangeValue): string {
  if (range.key === 'custom') return range.label;

  switch (range.key) {
    case 'today': return 'Today';
    case 'yesterday': return 'Yesterday';
    case 'this_week': return 'This Week';
    case 'last_7': return 'Last 7 Days';
    case 'this_month': return 'This Month';
    case 'last_month': return 'Last Month';
    case 'last_30': return 'Last 30 Days';
    case 'this_year': return 'This Year';
    default: return 'This Month';
  }
}

export function getDaysDiff(start: Date | null, end: Date | null) {
  if (!start || !end) return 30;
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}

// ─── Analytics Types ────────────────────────────────────────

export type HourlyPoint = { hour: string; bookings: number; income: number };
export type DailyPoint = { day: string; bookings: number; income: number };
export type WeeklyPoint = { week: string; bookings: number; income: number };
export type MonthlyPoint = { month: string; bookings: number; income: number; lastYear: number };
export type ChartTrends = {
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  weeklyThisMonth: WeeklyPoint[];
  weeklyLastMonth: WeeklyPoint[];
  monthly: MonthlyPoint[];
};
export type BookingStatusItem = { status: string; count: number; color: string; bg: string };
export type TopVehicleItem = { name: string; plate: string; bookings: number; utilization: number };
export type FleetVehicleItem = { name: string; plate: string; status: string; daysRented: number; daysAvailable: number; utilization: number; mileage: number; lastService: string };
export type DamageReportItem = { vehicle: string; date: string; description: string; status: string; severity: string };
export type CustomerReviewItem = { customer: string; vehicle: string; rating: number; comment: string; date: string };
export type SalesByVehicleItem = { name: string; bookings: number; income: number };
export type VoucherPerfItem = { code: string; uses: number; conversionRate: number; status: string };
export type BusiestDayItem = { day: string; bookings: number; percent: number };
export type MonthlyComp = { sales: number; income: number; customers: number; avgDuration: number; satisfaction: number; onTime: number };
export type YearlyComp = { totalSales: number; totalIncome: number; totalCustomers: number; avgUtilization: number };

export const EMPTY_TRENDS: ChartTrends = {
  hourly: [],
  daily: [],
  weeklyThisMonth: [],
  weeklyLastMonth: [],
  monthly: [],
};

export function getChartDataForRange(range: DateRangeValue, trends: ChartTrends): {
  data: Record<string, unknown>[];
  label: string;
  labelKey: string;
  maxIncome: number;
  maxBookings: number;
} {
  const days = range.key === 'custom' ? getDaysDiff(range.startDate, range.endDate) : 0;

  if (range.key === 'today' || range.key === 'yesterday' || (range.key === 'custom' && days <= 2)) {
    const data = trends.hourly;
    return {
      data,
      label: range.key === 'custom' ? 'Selected Period — Hourly' : `${range.key === 'today' ? 'Today' : 'Yesterday'} — Hourly`,
      labelKey: 'hour',
      maxIncome: Math.max(...data.map(d => d.income), 1) + 5000,
      maxBookings: Math.max(...data.map(d => d.bookings), 1) + 1,
    };
  }

  if (range.key === 'this_week' || range.key === 'last_7' || (range.key === 'custom' && days <= 14)) {
    const data = trends.daily;
    return {
      data: range.key === 'custom' ? data.slice(0, Math.min(days, 7)) : data,
      label: range.key === 'custom' ? 'Selected Period — Daily' : `${range.key === 'this_week' ? 'This Week' : 'Last 7 Days'} — Daily`,
      labelKey: 'day',
      maxIncome: Math.max(...data.map(d => d.income), 1) + 50000,
      maxBookings: Math.max(...data.map(d => d.bookings), 1) + 4,
    };
  }

  // Monthly/Weekly view
  let data: Record<string, unknown>[] = trends.weeklyThisMonth;
  let label = 'This Month';

  if (range.key === 'last_month') {
    data = trends.weeklyLastMonth;
    label = 'Last Month';
  } else if (range.key === 'this_year') {
    data = trends.monthly;
    label = `Full Year (${new Date().getFullYear()})`;
    return {
      data,
      label,
      labelKey: 'month',
      maxIncome: Math.max(...data.map(d => Number(d.income)), 1) + 100000,
      maxBookings: Math.max(...data.map(d => Number(d.bookings)), 1) + 10,
    };
  } else if (range.key === 'custom') {
    label = 'Selected Period';
  }

  return {
    data,
    label,
    labelKey: 'week',
    maxIncome: Math.max(...data.map(d => Number(d.income)), 1) + 50000,
    maxBookings: Math.max(...data.map(d => Number(d.bookings)), 1) + 4,
  };
}
