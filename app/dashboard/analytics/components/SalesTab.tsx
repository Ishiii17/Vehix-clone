'use client';

import { useState, useMemo } from 'react';
import { FaShoppingCart, FaCalendarAlt, FaUsers, FaCheckCircle, FaArrowUp, FaDownload } from 'react-icons/fa';
import { MetricCard, SectionCard, ToggleSwitch, DualBarChart } from './ChartComponents';
import { peso, getDateRangeLabel, getChartDataForRange, ChartTrends, SalesByVehicleItem, VoucherPerfItem } from '../types';
import { DateRangeValue } from '../../../components/dashboard/DateRangePicker';

export default function SalesTab({ dateRange, trends, salesByVehicle, voucherPerf }: {
  dateRange: DateRangeValue;
  trends: ChartTrends;
  salesByVehicle: SalesByVehicleItem[];
  voucherPerf: VoucherPerfItem[];
}) {
  const [salesView, setSalesView] = useState('monthly');
  const [salesMetric, setSalesMetric] = useState<'bookings' | 'income'>('income');

  const chartData = useMemo(() => getChartDataForRange(dateRange, trends), [dateRange, trends]);
  const isWeeklyView = salesView === 'weekly';
  const currentData = useMemo(() => isWeeklyView ? trends.daily as Record<string, unknown>[] : chartData.data, [isWeeklyView, chartData, trends]);
  const currentLabelKey = isWeeklyView ? 'day' : chartData.labelKey;
  const currentMaxIncome = isWeeklyView ? Math.max(...trends.daily.map(d => d.income), 1) + 50000 : chartData.maxIncome;
  const currentMaxBookings = isWeeklyView ? Math.max(...trends.daily.map(d => d.bookings), 1) + 4 : chartData.maxBookings;
  const totalIncome = useMemo(() => currentData.reduce((sum: number, item) => sum + Number(item.income), 0), [currentData]);
  const totalBookings = useMemo(() => currentData.reduce((sum: number, item) => sum + Number(item.bookings), 0), [currentData]);
  const scaledKPIIncome = totalIncome;
  const scaledKPIBookings = totalBookings;
  const maxVehicleIncome = useMemo(() => Math.max(...salesByVehicle.map(v => v.income), 1), [salesByVehicle]);
  const label = useMemo(() => getDateRangeLabel(dateRange), [dateRange]);

  return (
    <div className="space-y-5">
      {/* Sales KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard label="Total Income" value={peso(scaledKPIIncome)} subtitle={label} change={14.8} icon={FaShoppingCart} />
        <MetricCard label="Total Bookings" value={scaledKPIBookings} change={14.8} icon={FaCalendarAlt} iconColor="text-blue-600 bg-blue-50" />
        <MetricCard label="New Customers" value={0} subtitle="—" icon={FaUsers} iconColor="text-indigo-600 bg-indigo-50" />
        <MetricCard label="Returning" value={0} subtitle="—" icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="Avg Duration" value="—" subtitle="Not yet tracked" icon={FaCalendarAlt} iconColor="text-purple-600 bg-purple-50" />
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
                ? peso(Math.max(...currentData.map(d => Number(d.income)), 0))
                : Math.max(...currentData.map(d => Number(d.bookings)), 0)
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
            {salesByVehicle.map((v, i) => (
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
                {voucherPerf.map((v, i) => (
                  <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-2.5 font-mono font-medium text-gray-800">{v.code}</td>
                    <td className="py-2.5 text-center text-gray-700">{v.uses}</td>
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
