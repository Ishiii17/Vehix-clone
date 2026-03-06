'use client';

import { FaUsers, FaCheckCircle, FaStar, FaClock, FaArrowUp, FaExclamationTriangle, FaDownload } from 'react-icons/fa';
import { MetricCard, SectionCard, DualBarChart, StarRating } from './ChartComponents';
import { peso, getDateRangeLabel, BusiestDayItem, MonthlyComp, YearlyComp, CustomerReviewItem } from '../types';
import { DateRangeValue } from '../../../components/dashboard/DateRangePicker';

export default function MetricsTab({ dateRange, busiestDays, monthlyComparison, yearlyComparison, customerReviews }: {
  dateRange: DateRangeValue;
  busiestDays: BusiestDayItem[];
  monthlyComparison: { thisMonth: MonthlyComp; lastMonth: MonthlyComp };
  yearlyComparison: { thisYear: YearlyComp; lastYear: YearlyComp };
  customerReviews: CustomerReviewItem[];
}) {
  const label = getDateRangeLabel(dateRange);
  const avgRating = customerReviews.length
    ? Math.round(customerReviews.reduce((s, r) => s + r.rating, 0) / customerReviews.length * 10) / 10
    : 0;

  return (
    <div className="space-y-5">
      {/* Customer KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Customers" value={yearlyComparison.thisYear.totalCustomers} subtitle={`${label}`} change={8.1} icon={FaUsers} />
        <MetricCard label="Repeat Rate" value="—" subtitle="Not yet tracked" icon={FaCheckCircle} iconColor="text-green-600 bg-green-50" />
        <MetricCard label="Avg Rating" value={avgRating ? `${avgRating} ★` : '—'} subtitle={`${customerReviews.length} reviews`} icon={FaStar} iconColor="text-yellow-500 bg-yellow-50" />
        <MetricCard label="On-Time" value="—" subtitle="Not yet tracked" icon={FaClock} iconColor="text-purple-600 bg-purple-50" />
      </div>

      {/* Customer Types + Busiest Days */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard title={`Customer Types — ${label}`}>
          <div className="grid grid-cols-3 gap-4 mb-5">
            {[
              { label: 'One-time', value: 0, color: 'text-gray-600', bg: 'bg-gray-100' },
              { label: 'Regular (2-5)', value: 0, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'VIP (6+)', value: 0, color: 'text-amber-600', bg: 'bg-amber-50' },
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
          <DualBarChart data={busiestDays} maxVal={Math.max(...busiestDays.map(d => d.bookings), 1) + 4} labelKey="day" primaryKey="bookings" height="h-40" />
          <div className="mt-4 p-3 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-800"><strong>Insight:</strong> Saturday is typically busier than weekdays. Consider dynamic pricing on weekends.</p>
          </div>
        </SectionCard>
      </div>

      {/* Quick Insights */}
      <SectionCard title="Quick Insights">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: FaArrowUp, color: 'text-green-600 bg-green-50', text: 'Weekend bookings up 23% this month' },
            { icon: FaCheckCircle, color: 'text-blue-600 bg-blue-50', text: 'Average booking lead time: 3 days' },
            { icon: FaClock, color: 'text-amber-600 bg-amber-50', text: 'Average booking lead time: 3 days' },
            { icon: FaArrowUp, color: 'text-green-600 bg-green-50', text: avgRating ? `Customer satisfaction: ${avgRating} stars` : 'No reviews yet' },
            { icon: FaUsers, color: 'text-indigo-600 bg-indigo-50', text: 'Regular customers account for the majority of bookings' },
            { icon: FaExclamationTriangle, color: 'text-red-600 bg-red-50', text: 'Review fleet utilization — some vehicles may be underused' },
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
          {customerReviews.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No reviews yet</p>
          ) : (
            customerReviews.map((r, i) => (
              <div key={i} className="p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-gray-800">{r.customer}</span>
                  <StarRating rating={r.rating} />
                </div>
                <p className="text-sm text-gray-600 mb-1">&ldquo;{r.comment}&rdquo;</p>
                <p className="text-xs text-gray-400">{r.vehicle} · {r.date}</p>
              </div>
            ))
          )}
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
                { metric: 'Income', current: monthlyComparison.thisMonth.income, prev: monthlyComparison.lastMonth.income, format: 'peso' },
                { metric: 'Total Sales', current: monthlyComparison.thisMonth.sales, prev: monthlyComparison.lastMonth.sales },
                { metric: 'New Customers', current: monthlyComparison.thisMonth.customers, prev: monthlyComparison.lastMonth.customers },
                { metric: 'Avg Duration', current: monthlyComparison.thisMonth.avgDuration, prev: monthlyComparison.lastMonth.avgDuration, unit: ' days' },
                { metric: 'Satisfaction', current: monthlyComparison.thisMonth.satisfaction, prev: monthlyComparison.lastMonth.satisfaction, unit: ' ★' },
                { metric: 'On-Time Rate', current: monthlyComparison.thisMonth.onTime, prev: monthlyComparison.lastMonth.onTime, unit: '%' },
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
                { metric: 'Total Income', current: yearlyComparison.thisYear.totalIncome, prev: yearlyComparison.lastYear.totalIncome, format: 'peso' },
                { metric: 'Total Bookings', current: yearlyComparison.thisYear.totalSales, prev: yearlyComparison.lastYear.totalSales },
                { metric: 'Total Customers', current: yearlyComparison.thisYear.totalCustomers, prev: yearlyComparison.lastYear.totalCustomers },
                { metric: 'Avg Utilization', current: yearlyComparison.thisYear.avgUtilization, prev: yearlyComparison.lastYear.avgUtilization, unit: '%' },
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
                <p className="text-sm text-green-800"><strong>Growth:</strong> {yearlyComparison.thisYear.totalIncome > yearlyComparison.lastYear.totalIncome ? `Income grew — ${peso(yearlyComparison.thisYear.totalIncome - yearlyComparison.lastYear.totalIncome)} more than last year!` : 'Building baseline data for year-over-year comparison.'}</p>
              </div>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
