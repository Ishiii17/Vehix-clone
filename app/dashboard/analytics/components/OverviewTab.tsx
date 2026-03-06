'use client';

import { useState, useMemo } from 'react';
import { FaShoppingCart, FaCalendarAlt, FaTachometerAlt, FaRobot, FaStar } from 'react-icons/fa';
import { MetricCard, SectionCard, ToggleSwitch, DualBarChart, HorizontalBar, DonutChart } from './ChartComponents';
import { peso, getDateRangeLabel, getChartDataForRange, ChartTrends, BookingStatusItem, TopVehicleItem } from '../types';
import { DateRangeValue } from '../../../components/dashboard/DateRangePicker';

export default function OverviewTab({ dateRange, kpiStats, trends, bookingStatus, topVehicles }: {
  dateRange: DateRangeValue;
  kpiStats: { totalBookings: number; totalRevenue: number; activeFleet: number; totalVehicles: number };
  trends: ChartTrends;
  bookingStatus: BookingStatusItem[];
  topVehicles: TopVehicleItem[];
}) {
  const [chartMode, setChartMode] = useState<'bookings' | 'income'>('income');

  const chartData = useMemo(() => getChartDataForRange(dateRange, trends), [dateRange, trends]);
  const totalChartIncome = useMemo(() => chartData.data.reduce((a: number, b) => a + Number(b.income), 0), [chartData]);
  const totalChartBookings = useMemo(() => chartData.data.reduce((a: number, b) => a + Number(b.bookings), 0), [chartData]);
  const maxVehicleBookings = useMemo(() => Math.max(...topVehicles.slice(0, 5).map(v => v.bookings), 1), [topVehicles]);
  const label = useMemo(() => getDateRangeLabel(dateRange), [dateRange]);

  return (
    <div className="space-y-5">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Income" value={peso(kpiStats.totalRevenue)} subtitle={`${kpiStats.totalBookings} bookings · ${label}`} change={14.8} icon={FaShoppingCart} />
        <MetricCard label="Active Bookings" value={kpiStats.totalBookings} subtitle={`${kpiStats.activeFleet} fleet active`} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="Fleet Utilization" value="67%" subtitle="Target: 75%" icon={FaTachometerAlt} iconColor="text-amber-600 bg-amber-50" />
        <MetricCard label="System Speed" value="18m" subtitle="Avg confirmation · AI: 2.3s" icon={FaRobot} iconColor="text-purple-600 bg-purple-50" />
        <MetricCard label="Satisfaction" value="4.6 ★" subtitle={`${label}`} change={5} icon={FaStar} iconColor="text-yellow-500 bg-yellow-50" />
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
            {topVehicles.slice(0, 5).map((v, i) => (
              <HorizontalBar key={i} label={v.name} value={v.bookings} maxVal={maxVehicleBookings} rank={i + 1} />
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Booking Status">
          <DonutChart segments={bookingStatus.map(s => ({ label: s.status, value: s.count, color: s.color }))} />
        </SectionCard>
      </div>
    </div>
  );
}
