'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import RoleGuard from '../../components/dashboard/RoleGuard';
import {
  FaChartLine, FaShoppingCart, FaCar, FaChartBar, FaArrowUp, FaArrowDown,
  FaClock, FaStar, FaWrench, FaTimesCircle, FaExclamationTriangle,
  FaUsers, FaCalendarAlt, FaCheckCircle, FaTachometerAlt, FaRobot,
  FaStarHalfAlt, FaRegStar, FaSearch, FaDownload
} from 'react-icons/fa';
import {
  SALES_TREND, WEEKLY_SALES, BOOKING_STATUS, TOP_VEHICLES, FLEET_VEHICLES,
  VOUCHER_PERFORMANCE, SALES_BY_VEHICLE, CUSTOMER_REVIEWS,
  YEARLY_COMPARISON, DAMAGE_REPORTS, BUSIEST_DAYS, MONTHLY_COMPARISON,
  HOURLY_TREND, WEEKLY_TREND_THIS_MONTH, WEEKLY_TREND_LAST_MONTH
} from './mockData';

import DateRangePicker, { DateRangeValue } from '../../components/dashboard/DateRangePicker';

// ─── Helpers ────────────────────────────────────────────────

const peso = (n: number) => `₱${n.toLocaleString()}`;

// ─── Date Range Utilities ───────────────────────────────────

function getRangeMultiplier(range: DateRangeValue): number {
  if (range.key === 'custom' && range.startDate && range.endDate) {
    const diffTime = Math.abs(range.endDate.getTime() - range.startDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays / 30;
  }

  switch (range.key) {
    case 'today': return 0.033;
    case 'yesterday': return 0.033;
    case 'this_week': return 0.25;
    case 'last_7': return 0.25;
    case 'this_month': return 1;
    case 'last_month': return 0.87;
    case 'last_30': return 1;
    case 'this_year': return 12;
    default: return 1;
  }
}

function getDateRangeLabel(range: DateRangeValue): string {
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

function getDaysDiff(start: Date | null, end: Date | null) {
  if (!start || !end) return 30;
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
}



function getChartDataForRange(range: DateRangeValue): {
  data: Record<string, unknown>[];
  label: string;
  labelKey: string;
  maxIncome: number;
  maxBookings: number;
} {
  const days = range.key === 'custom' ? getDaysDiff(range.startDate, range.endDate) : 0;

  if (range.key === 'today' || range.key === 'yesterday' || (range.key === 'custom' && days <= 2)) {
    const data = HOURLY_TREND;
    return {
      data,
      label: range.key === 'custom' ? 'Selected Period — Hourly' : `${range.key === 'today' ? 'Today' : 'Yesterday'} — Hourly`,
      labelKey: 'hour',
      maxIncome: Math.max(...data.map(d => d.income)) + 5000,
      maxBookings: Math.max(...data.map(d => d.bookings)) + 1,
    };
  }

  if (range.key === 'this_week' || range.key === 'last_7' || (range.key === 'custom' && days <= 14)) {
    const data = WEEKLY_SALES;
    return {
      data: range.key === 'custom' ? data.slice(0, Math.min(days, 7)) : data, // Simple slice for mock
      label: range.key === 'custom' ? 'Selected Period — Daily' : `${range.key === 'this_week' ? 'This Week' : 'Last 7 Days'} — Daily`,
      labelKey: 'day',
      maxIncome: Math.max(...data.map(d => d.income)) + 50000,
      maxBookings: Math.max(...data.map(d => d.bookings)) + 4,
    };
  }

  // Monthly/Weekly view
  let data: Record<string, unknown>[] = WEEKLY_TREND_THIS_MONTH;
  let label = 'This Month';

  if (range.key === 'last_month') {
    data = WEEKLY_TREND_LAST_MONTH;
    label = 'Last Month';
  } else if (range.key === 'this_year') {
    data = SALES_TREND;
    label = `Full Year (${new Date().getFullYear()})`;
    return {
      data,
      label,
      labelKey: 'month',
      maxIncome: Math.max(...data.map(d => Number(d.income))) + 100000,
      maxBookings: Math.max(...data.map(d => Number(d.bookings))) + 10,
    };
  } else if (range.key === 'custom') {
    label = 'Selected Period';
    // Falls through with this-month weekly data as the closest approximation
  }

  return {
    data,
    label,
    labelKey: 'week',
    maxIncome: Math.max(...data.map(d => Number(d.income))) + 50000,
    maxBookings: Math.max(...data.map(d => Number(d.bookings))) + 4,
  };
}

/** Scales a number value according to the selected date range */
function scaleValue(value: number, range: DateRangeValue): number {
  return Math.round(value * getRangeMultiplier(range));
}

// ─── Shared Components ──────────────────────────────────────

function MetricCard({ label, value, subtitle, change, icon: Icon, iconColor = 'text-primary bg-primary/10' }: {
  label: string; value: string | number; subtitle?: string; change?: number;
  icon?: React.ComponentType<{ className?: string }>; iconColor?: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
          {change !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-bold mt-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? <FaArrowUp className="w-2.5 h-2.5" /> : <FaArrowDown className="w-2.5 h-2.5" />}
              {Math.abs(change)}% vs last period
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl ${iconColor} flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}

function SectionCard({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-base font-bold text-gray-900">{title}</h3>
        {action}
      </div>
      {children}
    </div>
  );
}

function ToggleSwitch({ options, value, onChange }: { options: { key: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
      {options.map(o => (
        <button key={o.key} onClick={() => onChange(o.key)}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${value === o.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function DualBarChart({ data, maxVal, labelKey, primaryKey, secondaryKey, primaryLabel, secondaryLabel, height = 'h-48', formatTooltip }: {
  data: Record<string, unknown>[]; maxVal: number; labelKey: string; primaryKey: string;
  secondaryKey?: string; primaryLabel?: string; secondaryLabel?: string;
  height?: string; formatTooltip?: (v: number) => string;
}) {
  const fmt = formatTooltip || ((v: number) => String(v));
  return (
    <div>
      <div className={`${height} flex items-stretch gap-1.5`}>
        {data.map((item, idx) => {
          const pVal = Number(item[primaryKey]);
          const sVal = secondaryKey ? Number(item[secondaryKey]) : 0;
          const pPct = Math.max((pVal / maxVal) * 100, 2);
          const sPct = secondaryKey ? Math.max((sVal / maxVal) * 100, 2) : 0;
          return (
            <div key={idx} className="flex-1 flex flex-col items-center group relative">
              {/* Tooltip */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs px-2.5 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 shadow-lg">
                {fmt(pVal)}
                {secondaryKey && <span className="text-gray-400 ml-1">vs {fmt(sVal)}</span>}
              </div>
              {/* Bars area — takes all vertical space */}
              <div className="w-full flex-1 flex items-end justify-center gap-0.5">
                <div
                  className="flex-1 bg-primary rounded-t-md hover:bg-primary/90 transition-all cursor-pointer"
                  style={{ height: `${pPct}%`, minHeight: '4px' }}
                />
                {secondaryKey && (
                  <div
                    className="flex-1 bg-gray-300 rounded-t-md hover:bg-gray-400 transition-all cursor-pointer"
                    style={{ height: `${sPct}%`, minHeight: '4px' }}
                  />
                )}
              </div>
              {/* Label */}
              <span className="text-[10px] text-gray-500 mt-1.5 font-medium shrink-0">{String(item[labelKey])}</span>
            </div>
          );
        })}
      </div>
      {secondaryKey && primaryLabel && (
        <div className="flex items-center justify-center gap-4 mt-3">
          <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-primary" /><span className="text-xs text-gray-500">{primaryLabel}</span></div>
          <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-gray-300" /><span className="text-xs text-gray-500">{secondaryLabel}</span></div>
        </div>
      )}
    </div>
  );
}

function HorizontalBar({ label, value, maxVal, rank, suffix }: { label: string; value: number; maxVal: number; rank: number; suffix?: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{rank}</span>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-baseline mb-1">
          <span className="text-sm font-medium text-gray-800 truncate">{label}</span>
          <span className="text-xs font-bold text-gray-900 ml-2 shrink-0">{suffix || value}</span>
        </div>
        <div className="bg-gray-100 rounded-full h-2">
          <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${(value / maxVal) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        if (star <= Math.floor(rating)) return <FaStar key={star} className="w-3.5 h-3.5 text-yellow-400" />;
        if (star === Math.ceil(rating) && rating % 1 !== 0) return <FaStarHalfAlt key={star} className="w-3.5 h-3.5 text-yellow-400" />;
        return <FaRegStar key={star} className="w-3.5 h-3.5 text-gray-300" />;
      })}
    </div>
  );
}

function DonutChart({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((a, b) => a + b.value, 0);
  const gradientParts = segments.reduce<{ parts: string[]; cum: number }>((acc, s) => {
    const start = acc.cum;
    const end = acc.cum + (s.value / total) * 100;
    acc.parts.push(`${s.color} ${start}% ${end}%`);
    acc.cum = end;
    return acc;
  }, { parts: [], cum: 0 }).parts;

  return (
    <div className="flex items-center gap-5">
      <div className="relative w-28 h-28 shrink-0">
        <div
          className="w-full h-full rounded-full"
          style={{ background: `conic-gradient(${gradientParts.join(', ')})` }}
        />
        <div className="absolute inset-3 bg-white rounded-full flex items-center justify-center">
          <span className="text-lg font-bold text-gray-900">{total}</span>
        </div>
      </div>
      <div className="space-y-2 flex-1">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-sm text-gray-700">{s.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-gray-900">{s.value}</span>
              <span className="text-xs text-gray-400">({Math.round(s.value / total * 100)}%)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────

const TABS = [
  { id: 'overview' as const, name: 'Overview', icon: FaChartLine },
  { id: 'sales' as const, name: 'Sales', icon: FaShoppingCart },
  { id: 'fleet' as const, name: 'Fleet', icon: FaCar },
  { id: 'metrics' as const, name: 'Metrics', icon: FaChartBar },
] as const;

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'fleet' | 'metrics'>('overview');
  const [isPending, startTransition] = useTransition();
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    key: 'this_month',
    label: 'This Month',
    startDate: new Date(),
    endDate: new Date()
  });

  // TODO: Replace with server-side aggregation queries when analytics table is populated
  const [kpiStats, setKpiStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    activeFleet: 0,
    totalVehicles: 0,
  });

  useEffect(() => {
    async function fetchKPIs() {
      const [bookingsRes, fleetRes] = await Promise.all([
        supabase.from('reservations').select('rental_price, status'),
        supabase.from('car').select('car_id, status'),
      ]);
      const bookings = bookingsRes.data ?? [];
      const fleet = fleetRes.data ?? [];
      setKpiStats({
        totalBookings: bookings.length,
        totalRevenue: bookings.reduce((sum: number, b: any) => sum + Number(b.rental_price ?? 0), 0),
        activeFleet: fleet.filter((c: any) => c.status === 'available').length,
        totalVehicles: fleet.length,
      });
    }
    fetchKPIs();
  }, []);

  return (
    <RoleGuard requiredModule="analytics">
      <div className="space-y-5">
        {/* Tabs & Date Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gray-200 gap-4">
          <div className="flex gap-0.5 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => startTransition(() => setActiveTab(tab.id))}
                  className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </div>
          <div className="pb-2 sm:pb-0 sm:pr-2">
            <DateRangePicker value={dateRange} onChange={setDateRange} />
          </div>
        </div>

        {/* Tab Content */}
        <div className={isPending ? 'opacity-60 pointer-events-none transition-opacity duration-150' : ''}>
          {activeTab === 'overview' && <OverviewTab dateRange={dateRange} kpiStats={kpiStats} />}
          {activeTab === 'sales' && <SalesTab dateRange={dateRange} />}
          {activeTab === 'fleet' && <FleetTab dateRange={dateRange} />}
          {activeTab === 'metrics' && <MetricsTab dateRange={dateRange} />}
        </div>
      </div>
    </RoleGuard>
  );
}

// ─── Tab 1: Overview ────────────────────────────────────────

function OverviewTab({ dateRange, kpiStats }: { dateRange: DateRangeValue; kpiStats: { totalBookings: number; totalRevenue: number; activeFleet: number; totalVehicles: number } }) {
  const [chartMode, setChartMode] = useState<'bookings' | 'income'>('income');

  const chartData = useMemo(() => getChartDataForRange(dateRange), [dateRange]);
  const scaledBookings = useMemo(() => scaleValue(124, dateRange), [dateRange]);
  const totalChartIncome = useMemo(() => chartData.data.reduce((a: number, b) => a + Number(b.income), 0), [chartData]);
  const totalChartBookings = useMemo(() => chartData.data.reduce((a: number, b) => a + Number(b.bookings), 0), [chartData]);
  const scaledBookingStatus = useMemo(() => BOOKING_STATUS.map(s => ({ ...s, count: scaleValue(s.count, dateRange) })), [dateRange]);
  const scaledTopVehicles = useMemo(() => TOP_VEHICLES.slice(0, 5).map(v => ({ ...v, bookings: scaleValue(v.bookings, dateRange) })), [dateRange]);
  const maxVehicleBookings = useMemo(() => Math.max(...scaledTopVehicles.map(v => v.bookings), 1), [scaledTopVehicles]);
  const label = useMemo(() => getDateRangeLabel(dateRange), [dateRange]);

  return (
    <div className="space-y-5">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Income" value={peso(kpiStats.totalRevenue)} subtitle={`${kpiStats.totalBookings} bookings · ${label}`} change={14.8} icon={FaShoppingCart} />
        <MetricCard label="Active Bookings" value={kpiStats.totalBookings} subtitle={`${kpiStats.activeFleet} fleet active`} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="Fleet Utilization" value="67%" subtitle="Target: 75%" icon={FaTachometerAlt} iconColor="text-amber-600 bg-amber-50" />
        <MetricCard label="System Speed" value="18m" subtitle="Avg confirmation · AI: 2.3s" icon={FaRobot} iconColor="text-purple-600 bg-purple-50" />
        <MetricCard label="Satisfaction" value="4.6 ★" subtitle={`${scaleValue(87, dateRange)} reviews · ${label}`} change={5} icon={FaStar} iconColor="text-yellow-500 bg-yellow-50" />
      </div>

      {/* Sales Trend Chart - Full Width */}
      <SectionCard title={`Sales Trend — ${chartData.label}`} action={
        <div className="flex items-center gap-2">
          <ToggleSwitch
            options={[{ key: 'income', label: '₱ Income' }, { key: 'bookings', label: '# Bookings' }]}
            value={chartMode}
            onChange={(v) => setChartMode(v as 'bookings' | 'income')}
          />
        </div>
      }>
        <DualBarChart
          data={chartData.data}
          maxVal={chartMode === 'income' ? chartData.maxIncome : chartData.maxBookings}
          labelKey={chartData.labelKey}
          primaryKey={chartMode === 'income' ? 'income' : 'bookings'}
          secondaryKey={chartMode === 'bookings' && dateRange.key === 'this_year' ? 'lastYear' : undefined}
          primaryLabel={chartMode === 'bookings' && dateRange.key === 'this_year' ? '2026' : undefined}
          secondaryLabel={chartMode === 'bookings' && dateRange.key === 'this_year' ? '2025' : undefined}
          height="h-52"
          formatTooltip={chartMode === 'income' ? (v) => peso(v) : undefined}
        />
        <div className="mt-3 p-3 bg-blue-50 rounded-xl flex items-center justify-between">
          <p className="text-sm text-blue-800">
            <strong>{label} Total:</strong> {peso(totalChartIncome)} from {totalChartBookings.toLocaleString()} bookings
          </p>
        </div>
      </SectionCard>

      {/* Bottom Row - Popular Vehicles + Booking Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title="Most Popular Vehicles">
          <div className="space-y-3">
            {scaledTopVehicles.map((v, i) => (
              <HorizontalBar key={i} label={v.name} value={v.bookings} maxVal={maxVehicleBookings} rank={i + 1} />
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Booking Status">
          <DonutChart segments={scaledBookingStatus.map(s => ({ label: s.status, value: s.count, color: s.color }))} />
        </SectionCard>
      </div>
    </div>
  );
}

// ─── Tab 2: Sales ───────────────────────────────────────────

function SalesTab({ dateRange }: { dateRange: DateRangeValue }) {
  const [salesView, setSalesView] = useState('monthly');
  const [salesMetric, setSalesMetric] = useState<'bookings' | 'income'>('income');

  const chartData = useMemo(() => getChartDataForRange(dateRange), [dateRange]);
  const isWeeklyView = salesView === 'weekly';
  const currentData = useMemo(() => isWeeklyView ? WEEKLY_SALES as Record<string, unknown>[] : chartData.data, [isWeeklyView, chartData]);
  const currentLabelKey = isWeeklyView ? 'day' : chartData.labelKey;
  const currentMaxIncome = isWeeklyView ? 420000 : chartData.maxIncome;
  const currentMaxBookings = isWeeklyView ? 32 : chartData.maxBookings;
  const totalIncome = useMemo(() => currentData.reduce((sum: number, item) => sum + Number(item.income), 0), [currentData]);
  const totalBookings = useMemo(() => currentData.reduce((sum: number, item) => sum + Number(item.bookings), 0), [currentData]);
  const scaledKPIIncome = useMemo(() => scaleValue(1488000, dateRange), [dateRange]);
  const scaledKPIBookings = useMemo(() => scaleValue(124, dateRange), [dateRange]);
  const scaledNewCustomers = useMemo(() => scaleValue(52, dateRange), [dateRange]);
  const scaledReturning = useMemo(() => scaleValue(72, dateRange), [dateRange]);
  const scaledSalesByVehicle = useMemo(() => SALES_BY_VEHICLE.map(v => ({
    ...v,
    bookings: scaleValue(v.bookings, dateRange),
    income: scaleValue(v.income, dateRange),
  })), [dateRange]);
  const maxVehicleIncome = useMemo(() => Math.max(...scaledSalesByVehicle.map(v => v.income), 1), [scaledSalesByVehicle]);
  const label = useMemo(() => getDateRangeLabel(dateRange), [dateRange]);

  return (
    <div className="space-y-5">
      {/* Sales KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Income" value={peso(scaledKPIIncome)} subtitle={label} change={14.8} icon={FaShoppingCart} />
        <MetricCard label="Total Bookings" value={scaledKPIBookings} change={14.8} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="New Customers" value={scaledNewCustomers} subtitle={`${Math.round(scaledNewCustomers / (scaledKPIBookings || 1) * 100)}% of bookings`} icon={FaUsers} iconColor="text-indigo-600 bg-indigo-50" />
        <MetricCard label="Returning" value={scaledReturning} subtitle={`${Math.round(scaledReturning / (scaledKPIBookings || 1) * 100)}% of bookings`} icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="Avg Duration" value="4.2 days" subtitle="Up from 3.8 days" icon={FaCalendarAlt} iconColor="text-purple-600 bg-purple-50" />
      </div>

      {/* Enhanced Booking Volume Chart - Full Width */}
      <SectionCard title={`${isWeeklyView ? 'Weekly' : chartData.label} Performance`} action={
        <div className="flex items-center gap-2">
          <ToggleSwitch options={[{ key: 'monthly', label: 'Range View' }, { key: 'weekly', label: 'Weekly' }]} value={salesView} onChange={setSalesView} />
          <ToggleSwitch options={[{ key: 'income', label: '₱ Income' }, { key: 'bookings', label: '# Bookings' }]} value={salesMetric} onChange={(v) => setSalesMetric(v as 'bookings' | 'income')} />
        </div>
      }>
        <DualBarChart
          data={currentData}
          maxVal={salesMetric === 'income' ? currentMaxIncome : currentMaxBookings}
          labelKey={currentLabelKey}
          primaryKey={salesMetric === 'income' ? 'income' : 'bookings'}
          height="h-64"
          formatTooltip={salesMetric === 'income' ? peso : undefined}
        />
        
        {/* Summary Stats */}
        <div className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Period Total</p>
            <p className="text-lg font-bold text-gray-900">{salesMetric === 'income' ? peso(totalIncome) : `${totalBookings} bookings`}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Average</p>
            <p className="text-lg font-bold text-gray-900">
              {salesMetric === 'income' ? peso(Math.round(totalIncome / (currentData.length || 1))) : Math.round(totalBookings / (currentData.length || 1))}
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Highest Period</p>
            <p className="text-lg font-bold text-green-600">
              {salesMetric === 'income' 
                ? peso(Math.max(...currentData.map(d => Number(d.income))))
                : Math.max(...currentData.map(d => Number(d.bookings)))
              }
            </p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Growth Trend</p>
            <div className="flex items-center gap-1">
              <FaArrowUp className="w-3 h-3 text-green-600" />
              <p className="text-lg font-bold text-green-600">+14.8%</p>
            </div>
          </div>
        </div>
      </SectionCard>

      {/* Income by Vehicle & Voucher Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title={`Income by Vehicle — ${label}`} action={
          <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors">
            <FaDownload className="w-3 h-3" /> Export
          </button>
        }>
          <div className="space-y-3">
            {scaledSalesByVehicle.map((v, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <span className="text-sm font-medium text-gray-800 truncate">{v.name}</span>
                    <span className="text-xs font-bold text-gray-900 ml-2 shrink-0">{peso(v.income)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full transition-all" style={{ width: `${(v.income / maxVehicleIncome) * 100}%` }} />
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">{v.bookings} bookings</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Voucher & Promo Performance">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 text-xs font-semibold text-gray-500 uppercase">Code</th>
                  <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase">Uses</th>
                  <th className="text-center py-2 text-xs font-semibold text-gray-500 uppercase">Rate</th>
                  <th className="text-right py-2 text-xs font-semibold text-gray-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {VOUCHER_PERFORMANCE.map((v, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-2.5 font-mono font-medium text-gray-800">{v.code}</td>
                    <td className="py-2.5 text-center text-gray-700">{scaleValue(v.uses, dateRange)}</td>
                    <td className="py-2.5 text-center">
                      <span className={`font-semibold ${v.conversionRate >= 80 ? 'text-green-600' : v.conversionRate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                        {v.conversionRate}%
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${v.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

// ─── Tab 3: Fleet ───────────────────────────────────────────

function FleetTab({ dateRange }: { dateRange: DateRangeValue }) {
  const [fleetSort, setFleetSort] = useState<'utilization' | 'name' | 'mileage'>('utilization');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredVehicles = useMemo(() => {
    let vehicles = [...FLEET_VEHICLES];
    if (statusFilter !== 'all') vehicles = vehicles.filter(v => v.status === statusFilter);
    if (searchQuery) vehicles = vehicles.filter(v => v.name.toLowerCase().includes(searchQuery.toLowerCase()) || v.plate.toLowerCase().includes(searchQuery.toLowerCase()));
    vehicles.sort((a, b) => {
      if (fleetSort === 'utilization') return b.utilization - a.utilization;
      if (fleetSort === 'mileage') return b.mileage - a.mileage;
      return a.name.localeCompare(b.name);
    });
    return vehicles;
  }, [fleetSort, statusFilter, searchQuery]);

  const { statusCounts, avgUtilization } = useMemo(() => {
    const counts = { all: 0, available: 0, rented: 0, maintenance: 0, out_of_service: 0 };
    let totalUtil = 0;
    for (const v of FLEET_VEHICLES) {
      counts.all++;
      if (v.status === 'available') counts.available++;
      else if (v.status === 'rented') counts.rented++;
      else if (v.status === 'maintenance') counts.maintenance++;
      else if (v.status === 'out_of_service') counts.out_of_service++;
      totalUtil += v.utilization;
    }
    return { statusCounts: counts, avgUtilization: Math.round(totalUtil / FLEET_VEHICLES.length) };
  }, []);

  // Scale top vehicles for the date range
  const scaledTopVehicles = TOP_VEHICLES.slice(0, 6).map(v => ({
    ...v,
    bookings: scaleValue(v.bookings, dateRange),
  }));
  const maxVehicleBookings = Math.max(...scaledTopVehicles.map(v => v.bookings), 1);
  const label = getDateRangeLabel(dateRange);

  return (
    <div className="space-y-5">
      {/* Fleet Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Fleet" value={FLEET_VEHICLES.length} subtitle={`Avg util: ${avgUtilization}%`} icon={FaCar} />
        <MetricCard label="Available" value={statusCounts.available} icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="On Rental" value={statusCounts.rented} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="Maintenance" value={statusCounts.maintenance} icon={FaWrench} iconColor="text-amber-600 bg-amber-50" />
        <MetricCard label="Out of Service" value={statusCounts.out_of_service} icon={FaTimesCircle} iconColor="text-red-600 bg-red-50" />
      </div>

      {/* Vehicle Utilization Table */}
      <SectionCard title="How Busy Is Each Vehicle?" action={
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <FaSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search vehicle..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-7 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30 w-36"
            />
          </div>
          {/* Status Filter */}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30">
            <option value="all">All ({statusCounts.all})</option>
            <option value="available">Available ({statusCounts.available})</option>
            <option value="rented">Rented ({statusCounts.rented})</option>
            <option value="maintenance">Maintenance ({statusCounts.maintenance})</option>
            <option value="out_of_service">Out ({statusCounts.out_of_service})</option>
          </select>
          {/* Sort */}
          <select value={fleetSort} onChange={(e) => setFleetSort(e.target.value as typeof fleetSort)}
            className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700 outline-none focus:ring-1 focus:ring-primary/30">
            <option value="utilization">Sort: Utilization</option>
            <option value="name">Sort: Name</option>
          </select>
        </div>
      }>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2.5 text-xs font-semibold text-gray-500 uppercase">Vehicle</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Status</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Rented</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase">Free</th>
                <th className="text-center py-2.5 text-xs font-semibold text-gray-500 uppercase w-40">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr><td colSpan={5} className="py-8 text-center text-sm text-gray-400">No vehicles match your filters</td></tr>
              ) : (
                filteredVehicles.map((v, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3">
                      <div className="font-medium text-gray-800">{v.name}</div>
                      <div className="text-xs text-gray-400">{v.plate}</div>
                    </td>
                    <td className="py-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                        v.status === 'available' ? 'bg-green-100 text-green-700' :
                        v.status === 'rented' ? 'bg-blue-100 text-blue-700' :
                        v.status === 'maintenance' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {v.status === 'out_of_service' ? 'Out' : v.status.charAt(0).toUpperCase() + v.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 text-center font-medium text-gray-700">{v.daysRented}d</td>
                    <td className="py-3 text-center text-gray-500">{v.daysAvailable}d</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-2">
                          <div className={`h-2 rounded-full ${v.utilization >= 70 ? 'bg-green-500' : v.utilization >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                            style={{ width: `${v.utilization}%` }} />
                        </div>
                        <span className={`text-xs font-bold w-8 text-right ${v.utilization >= 70 ? 'text-green-600' : v.utilization >= 40 ? 'text-amber-600' : 'text-red-600'}`}>
                          {v.utilization}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {/* Summary row */}
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
          <span>Showing {filteredVehicles.length} of {FLEET_VEHICLES.length} vehicles</span>
          <span>Average utilization: <strong className={`${avgUtilization >= 60 ? 'text-green-600' : 'text-amber-600'}`}>{avgUtilization}%</strong></span>
        </div>
      </SectionCard>

      {/* Most Popular + Damage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title={`Most Popular Vehicles — ${label}`}>
          <div className="space-y-2.5">
            {scaledTopVehicles.map((v, i) => (
              <HorizontalBar key={i} label={`${v.name} (${v.plate})`} value={v.bookings} maxVal={maxVehicleBookings} rank={i + 1} />
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Damage Reports" action={<span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">{DAMAGE_REPORTS.filter(d => d.status === 'pending').length} pending</span>}>
          <div className="space-y-3">
            {DAMAGE_REPORTS.map((d, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${d.severity === 'high' ? 'bg-red-100 text-red-600' : d.severity === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-yellow-100 text-yellow-600'}`}>
                  <FaExclamationTriangle className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-gray-800 truncate">{d.vehicle}</p>
                    <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${d.status === 'fixed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{d.status}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{d.description} · {d.date}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

// ─── Tab 4: Metrics ─────────────────────────────────────────

function MetricsTab({ dateRange }: { dateRange: DateRangeValue }) {
  // Scale metrics for the date range
  const scaledCustomers = scaleValue(456, dateRange);
  const scaledNewCustomers = scaleValue(34, dateRange);
  const scaledReviews = scaleValue(87, dateRange);
  const label = getDateRangeLabel(dateRange);

  // Scale busiest days
  const scaledBusiestDays = BUSIEST_DAYS.map(d => ({
    ...d,
    bookings: scaleValue(d.bookings, dateRange),
  }));

  // Scale comparison data
  const scaledThisMonth = {
    sales: scaleValue(MONTHLY_COMPARISON.thisMonth.sales, dateRange),
    income: scaleValue(MONTHLY_COMPARISON.thisMonth.income, dateRange),
    customers: scaleValue(MONTHLY_COMPARISON.thisMonth.customers, dateRange),
    avgDuration: MONTHLY_COMPARISON.thisMonth.avgDuration,
    satisfaction: MONTHLY_COMPARISON.thisMonth.satisfaction,
    onTime: MONTHLY_COMPARISON.thisMonth.onTime,
  };
  const scaledLastMonth = {
    sales: scaleValue(MONTHLY_COMPARISON.lastMonth.sales, dateRange),
    income: scaleValue(MONTHLY_COMPARISON.lastMonth.income, dateRange),
    customers: scaleValue(MONTHLY_COMPARISON.lastMonth.customers, dateRange),
    avgDuration: MONTHLY_COMPARISON.lastMonth.avgDuration,
    satisfaction: MONTHLY_COMPARISON.lastMonth.satisfaction,
    onTime: MONTHLY_COMPARISON.lastMonth.onTime,
  };

  return (
    <div className="space-y-5">
      {/* Customer KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Customers" value={scaledCustomers} subtitle={`+${scaledNewCustomers} · ${label}`} change={8.1} icon={FaUsers} />
        <MetricCard label="Repeat Rate" value="62%" subtitle="Customer loyalty" icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="Avg Rating" value="4.6 ★" subtitle={`${scaledReviews} reviews`} icon={FaStar} iconColor="text-yellow-500 bg-yellow-50" />
        <MetricCard label="On-Time" value="92%" subtitle="Pickup & returns" icon={FaClock} iconColor="text-purple-600 bg-purple-50" />
      </div>

      {/* Customer Types + Busiest Days */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title={`Customer Types — ${label}`}>
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'One-time', value: scaleValue(174, dateRange), color: 'text-gray-600', bg: 'bg-gray-100' },
              { label: 'Regular (2-5)', value: scaleValue(198, dateRange), color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'VIP (6+)', value: scaleValue(84, dateRange), color: 'text-amber-600', bg: 'bg-amber-50' },
            ].map((seg, i) => (
              <div key={i} className={`${seg.bg} rounded-xl p-4 text-center`}>
                <div className={`text-2xl font-bold ${seg.color}`}>{seg.value}</div>
                <div className="text-xs text-gray-500 mt-1">{seg.label}</div>
              </div>
            ))}
          </div>
          <div className="flex rounded-full h-4 overflow-hidden">
            <div className="bg-gray-400" style={{ width: '38%' }} title="One-time: 38%" />
            <div className="bg-blue-500" style={{ width: '43%' }} title="Regular: 43%" />
            <div className="bg-amber-500" style={{ width: '19%' }} title="VIP: 19%" />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>One-time 38%</span><span>Regular 43%</span><span>VIP 19%</span>
          </div>
        </SectionCard>

        <SectionCard title={`Busiest Days — ${label}`}>
          <DualBarChart data={scaledBusiestDays} maxVal={Math.max(...scaledBusiestDays.map(d => d.bookings)) + 4} labelKey="day" primaryKey="bookings" height="h-40" />
          <div className="mt-4 p-3 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-800"><strong>📊 Insight:</strong> Saturday is 2x busier than Tuesday. Consider dynamic pricing on weekends.</p>
          </div>
        </SectionCard>
      </div>

      {/* Quick Insights */}
      <SectionCard title="Quick Insights">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: FaArrowUp, color: 'text-green-600 bg-green-50', text: 'Weekend bookings up 23% this month' },
            { icon: FaCheckCircle, color: 'text-blue-600 bg-blue-50', text: 'Honda Civic is the top vehicle with 45 bookings' },
            { icon: FaClock, color: 'text-amber-600 bg-amber-50', text: 'Average booking lead time: 3 days' },
            { icon: FaArrowUp, color: 'text-green-600 bg-green-50', text: 'Customer satisfaction improved to 4.6 stars' },
            { icon: FaExclamationTriangle, color: 'text-red-600 bg-red-50', text: 'Toyota Fortuner has low utilization (33%)' },
            { icon: FaUsers, color: 'text-indigo-600 bg-indigo-50', text: 'Regular customers account for 43% of all bookings' },
          ].map((insight, i) => (
            <div key={i} className="flex items-start gap-2.5 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
              <div className={`w-7 h-7 rounded-lg ${insight.color} flex items-center justify-center shrink-0`}>
                <insight.icon className="w-3.5 h-3.5" />
              </div>
              <p className="text-sm text-gray-700 leading-snug">{insight.text}</p>
            </div>
          ))}
        </div>
      </SectionCard>


      {/* Recent Reviews - Full Width */}
      <SectionCard title="Recent Reviews">
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {CUSTOMER_REVIEWS.map((r, i) => (
            <div key={i} className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-gray-800">{r.customer}</span>
                <StarRating rating={r.rating} />
              </div>
              <p className="text-sm text-gray-600 mb-1">&ldquo;{r.comment}&rdquo;</p>
              <p className="text-xs text-gray-400">{r.vehicle} · {r.date}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Month & Year Comparisons */}
      <SectionCard title="Business Performance Comparison" action={
        <button className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors">
          <FaDownload className="w-3 h-3" /> Export
        </button>
      }>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Month Comparison */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">This Month vs Last Month</h4>
            <div className="space-y-3">
              {[
              { metric: 'Income', current: scaledThisMonth.income, prev: scaledLastMonth.income, format: 'peso' },
                { metric: 'Total Sales', current: scaledThisMonth.sales, prev: scaledLastMonth.sales },
                { metric: 'New Customers', current: scaledThisMonth.customers, prev: scaledLastMonth.customers },
                { metric: 'Avg Duration', current: scaledThisMonth.avgDuration, prev: scaledLastMonth.avgDuration, unit: ' days' },
                { metric: 'Satisfaction', current: scaledThisMonth.satisfaction, prev: scaledLastMonth.satisfaction, unit: ' ★' },
                { metric: 'On-Time Rate', current: scaledThisMonth.onTime, prev: scaledLastMonth.onTime, unit: '%' },
              ].map((row, i) => {
                const diff = row.current - row.prev;
                const pct = row.prev ? Math.round((diff / row.prev) * 100) : 0;
                return (
                  <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50">
                    <span className="text-sm text-gray-600">{row.metric}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">
                        {row.format === 'peso' ? peso(row.current) : `${row.current}${row.unit || ''}`}
                      </span>
                      <span className={`text-xs font-semibold ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {diff >= 0 ? '⬆' : '⬇'} {Math.abs(pct)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Year Comparison */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-3">This Year vs Last Year</h4>
            <div className="space-y-3">
              {[
                { metric: 'Total Income', current: YEARLY_COMPARISON.thisYear.totalIncome, prev: YEARLY_COMPARISON.lastYear.totalIncome, format: 'peso' },
                { metric: 'Total Bookings', current: YEARLY_COMPARISON.thisYear.totalSales, prev: YEARLY_COMPARISON.lastYear.totalSales },
                { metric: 'Total Customers', current: YEARLY_COMPARISON.thisYear.totalCustomers, prev: YEARLY_COMPARISON.lastYear.totalCustomers },
                { metric: 'Avg Utilization', current: YEARLY_COMPARISON.thisYear.avgUtilization, prev: YEARLY_COMPARISON.lastYear.avgUtilization, unit: '%' },
              ].map((row, i) => {
                const diff = row.current - row.prev;
                const pct = row.prev ? Math.round((diff / row.prev) * 100) : 0;
                return (
                  <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50">
                    <span className="text-sm text-gray-600">{row.metric}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-gray-900">
                        {row.format === 'peso' ? peso(row.current) : `${row.current.toLocaleString()}${row.unit || ''}`}
                      </span>
                      <span className={`text-xs font-semibold ${diff >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {diff >= 0 ? '⬆' : '⬇'} {Math.abs(pct)}%
                      </span>
                    </div>
                  </div>
                );
              })}
              <div className="mt-3 p-3 bg-green-50 rounded-xl">
                <p className="text-sm text-green-800"><strong>📈 Growth:</strong> Income grew 31% year-over-year — {peso(YEARLY_COMPARISON.thisYear.totalIncome - YEARLY_COMPARISON.lastYear.totalIncome)} more than last year!</p>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
