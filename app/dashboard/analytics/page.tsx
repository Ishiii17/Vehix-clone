'use client';

import { useState, useMemo, useTransition, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { FaChartLine, FaShoppingCart, FaCar, FaChartBar } from 'react-icons/fa';
import DateRangePicker, { DateRangeValue } from '../../components/dashboard/DateRangePicker';

import {
  ChartTrends, EMPTY_TRENDS,
  BookingStatusItem, TopVehicleItem, FleetVehicleItem, DamageReportItem,
  CustomerReviewItem, SalesByVehicleItem, VoucherPerfItem,
  BusiestDayItem, MonthlyComp, YearlyComp,
} from './types';

import OverviewTab from './components/OverviewTab';
import SalesTab from './components/SalesTab';
import FleetAnalyticsTab from './components/FleetAnalyticsTab';
import MetricsTab from './components/MetricsTab';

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

  type RawRes = { reservation_id: string; car_id: string | null; user_id: string | null; status: string | null; rental_price: number | null; start_date: string | null; end_date: string | null; created_at: string | null };
  const [rawReservations, setRawReservations] = useState<RawRes[]>([]);
  const [totalVehicles, setTotalVehicles] = useState(0);
  const [activeFleet, setActiveFleet] = useState(0);

  const kpiStats = useMemo(() => {
    const now = new Date();
    const filtered = rawReservations.filter(r => {
      if (!r.start_date) return false;
      const d = new Date(r.start_date);
      const key = dateRange.key;
      if (key === 'custom') {
        return dateRange.startDate && dateRange.endDate && d >= dateRange.startDate && d <= dateRange.endDate;
      }
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      switch (key) {
        case 'today': return d >= today;
        case 'yesterday': { const y = new Date(today); y.setDate(y.getDate() - 1); return d >= y && d < today; }
        case 'this_week': { const s = new Date(today); s.setDate(s.getDate() - (s.getDay() === 0 ? 6 : s.getDay() - 1)); return d >= s; }
        case 'last_7': { const s = new Date(today); s.setDate(s.getDate() - 7); return d >= s; }
        case 'this_month': return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        case 'last_month': { const lm = now.getMonth() === 0 ? 11 : now.getMonth() - 1; const ly = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(); return d.getMonth() === lm && d.getFullYear() === ly; }
        case 'last_30': { const s = new Date(today); s.setDate(s.getDate() - 30); return d >= s; }
        case 'this_year': return d.getFullYear() === now.getFullYear();
        default: return true;
      }
    });
    return {
      totalBookings: filtered.length,
      totalRevenue: filtered.reduce((s, r) => s + Number(r.rental_price ?? 0), 0),
      activeFleet,
      totalVehicles,
    };
  }, [rawReservations, dateRange, activeFleet, totalVehicles]);
  const [trends, setTrends] = useState<ChartTrends>(EMPTY_TRENDS);
  const [bookingStatus, setBookingStatus] = useState<BookingStatusItem[]>([]);
  const [topVehicles, setTopVehicles] = useState<TopVehicleItem[]>([]);
  const [fleetVehicles, setFleetVehicles] = useState<FleetVehicleItem[]>([]);
  const [damageReports, setDamageReports] = useState<DamageReportItem[]>([]);
  const [customerReviews, setCustomerReviews] = useState<CustomerReviewItem[]>([]);
  const [salesByVehicle, setSalesByVehicle] = useState<SalesByVehicleItem[]>([]);
  const [voucherPerf, setVoucherPerf] = useState<VoucherPerfItem[]>([]);
  const [busiestDays, setBusiestDays] = useState<BusiestDayItem[]>([]);
  const [monthlyComparison, setMonthlyComparison] = useState<{ thisMonth: MonthlyComp; lastMonth: MonthlyComp }>({
    thisMonth: { sales: 0, income: 0, customers: 0, avgDuration: 0, satisfaction: 0, onTime: 0 },
    lastMonth: { sales: 0, income: 0, customers: 0, avgDuration: 0, satisfaction: 0, onTime: 0 },
  });
  const [yearlyComparison, setYearlyComparison] = useState<{ thisYear: YearlyComp; lastYear: YearlyComp }>({
    thisYear: { totalSales: 0, totalIncome: 0, totalCustomers: 0, avgUtilization: 0 },
    lastYear: { totalSales: 0, totalIncome: 0, totalCustomers: 0, avgUtilization: 0 },
  });

  useEffect(() => {
    async function fetchAnalytics() {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const thisYear = now.getFullYear();
      const lastYear = thisYear - 1;
      const thisMonth = now.getMonth();
      const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];

      const [reservationsRes, carsRes, inspRes, feedbackRes, vouchersRes] = await Promise.all([
        supabase.from('reservations').select('reservation_id, car_id, user_id, status, rental_price, start_date, end_date, created_at'),
        supabase.from('car').select('car_id, brand, model, plate_number, status, current_mileage'),
        supabase.from('inspection').select('car_id, damages, status, damage_cost, is_damage, car(brand, model, plate_number)').eq('is_damage', true),
        supabase.from('feedback').select('rating, message, date_posted, users(first_name, last_name), car(brand, model)').order('date_posted', { ascending: false }).limit(10),
        supabase.from('vouchers').select('voucher_id, discount_type, discount_value, times_used, max_uses, status').order('times_used', { ascending: false }).limit(10),
      ]);

      type FetchRawRes = RawRes;
      type RawCar = { car_id: string; brand: string | null; model: string | null; plate_number: string | null; status: string | null; current_mileage: number | null };
      type RawInsp = { car_id: string | null; damages: string | null; status: string | null; damage_cost: number | null; is_damage: boolean | null; car: { brand: string | null; model: string | null; plate_number: string | null } | { brand: string | null; model: string | null; plate_number: string | null }[] | null };
      type RawFeedback = { rating: number | null; message: string | null; date_posted: string | null; users: { first_name: string | null; last_name: string | null } | { first_name: string | null; last_name: string | null }[] | null; car: { brand: string | null; model: string | null } | { brand: string | null; model: string | null }[] | null };
      type RawVoucher = { voucher_id: string; discount_type: string | null; discount_value: number | null; times_used: number | null; max_uses: number | null; status: string | null };

      const reservations = (reservationsRes.data ?? []) as FetchRawRes[];
      const cars = (carsRes.data ?? []) as RawCar[];
      const inspections = (inspRes.data ?? []) as RawInsp[];
      const feedbackData = (feedbackRes.data ?? []) as RawFeedback[];
      const voucherData = (vouchersRes.data ?? []) as RawVoucher[];

      // ─── Store raw data for date-filtered KPIs ────────────────
      setRawReservations(reservations);
      setActiveFleet(cars.filter(c => c.status === 'available').length);
      setTotalVehicles(cars.length);

      // ─── BOOKING_STATUS ──────────────────────────────────────
      const sc = { Active: 0, Completed: 0, Upcoming: 0, Cancelled: 0 };
      reservations.forEach(r => {
        if (r.status === 'active') sc.Active++;
        else if (r.status === 'completed') sc.Completed++;
        else if (r.status === 'confirmed' || r.status === 'pending') sc.Upcoming++;
        else if (r.status === 'cancelled') sc.Cancelled++;
      });
      setBookingStatus([
        { status: 'Active', count: sc.Active, color: '#22c55e', bg: 'bg-green-500' },
        { status: 'Completed', count: sc.Completed, color: '#6b7280', bg: 'bg-gray-500' },
        { status: 'Upcoming', count: sc.Upcoming, color: '#3b82f6', bg: 'bg-blue-500' },
        { status: 'Cancelled', count: sc.Cancelled, color: '#ef4444', bg: 'bg-red-500' },
      ]);

      // ─── TOP_VEHICLES + SALES_BY_VEHICLE ────────────────────
      const carsById = new Map(cars.map(c => [c.car_id, c]));
      const carStats = new Map<string, { bookings: number; income: number; daysRented: number }>();
      reservations.forEach(r => {
        if (!r.car_id) return;
        const existing = carStats.get(r.car_id) ?? { bookings: 0, income: 0, daysRented: 0 };
        existing.bookings++;
        existing.income += Number(r.rental_price ?? 0);
        if (r.start_date && r.end_date) {
          const days = Math.max(1, Math.ceil((new Date(r.end_date).getTime() - new Date(r.start_date).getTime()) / 86400000));
          existing.daysRented += days;
        }
        carStats.set(r.car_id, existing);
      });
      const sortedCars = [...carStats.entries()].sort((a, b) => b[1].bookings - a[1].bookings);
      const top = sortedCars.slice(0, 8).map(([carId, stats]) => {
        const car = carsById.get(carId);
        return {
          name: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : carId,
          plate: car?.plate_number ?? '',
          bookings: stats.bookings,
          utilization: Math.min(Math.round((stats.daysRented / 30) * 100), 100),
        };
      });
      setTopVehicles(top);
      setSalesByVehicle(sortedCars.slice(0, 8).map(([carId, stats]) => {
        const car = carsById.get(carId);
        return { name: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : carId, bookings: stats.bookings, income: stats.income };
      }));

      // ─── FLEET_VEHICLES ──────────────────────────────────────
      setFleetVehicles(cars.map(car => {
        const stats = carStats.get(car.car_id);
        const daysRented = Math.min(stats?.daysRented ?? 0, 30);
        return {
          name: `${car.brand ?? ''} ${car.model ?? ''}`.trim(),
          plate: car.plate_number ?? '',
          status: car.status ?? 'available',
          daysRented,
          daysAvailable: 30 - daysRented,
          utilization: Math.round((daysRented / 30) * 100),
          mileage: Number(car.current_mileage ?? 0),
          lastService: '',
        };
      }));

      // ─── DAMAGE_REPORTS ──────────────────────────────────────
      setDamageReports(inspections.map(insp => {
        const car = Array.isArray(insp.car) ? insp.car[0] : insp.car;
        const cost = Number(insp.damage_cost ?? 0);
        return {
          vehicle: car ? `${car.brand ?? ''} ${car.model ?? ''} ${car.plate_number ?? ''}`.trim() : 'Unknown',
          date: '',
          description: String(insp.damages ?? 'Damage reported'),
          status: String(insp.status ?? 'pending').toLowerCase() === 'passed' ? 'fixed' : 'pending',
          severity: cost > 5000 ? 'high' : cost > 1000 ? 'medium' : 'low',
        };
      }));

      // ─── CUSTOMER_REVIEWS ────────────────────────────────────
      setCustomerReviews(feedbackData.map(f => {
        const user = Array.isArray(f.users) ? f.users[0] : f.users;
        const car = Array.isArray(f.car) ? f.car[0] : f.car;
        return {
          customer: user ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || 'Customer' : 'Customer',
          vehicle: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : 'Vehicle',
          rating: Number(f.rating ?? 0),
          comment: String(f.message ?? ''),
          date: f.date_posted ? String(f.date_posted).slice(0, 10) : '',
        };
      }));

      // ─── VOUCHER_PERFORMANCE ─────────────────────────────────
      setVoucherPerf(voucherData.map(v => ({
        code: String(v.voucher_id ?? '').slice(-8).toUpperCase(),
        uses: Number(v.times_used ?? 0),
        conversionRate: Number(v.max_uses ?? 0) > 0 ? Math.round(Number(v.times_used ?? 0) / Number(v.max_uses ?? 1) * 100) : 0,
        status: String(v.status ?? 'active'),
      })));

      // ─── TREND DATA ──────────────────────────────────────────
      const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const DAYS_WEEK = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
      const DAYS_FULL = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
      const HOURS = ['6AM','7AM','8AM','9AM','10AM','11AM','12PM','1PM','2PM','3PM','4PM','5PM','6PM','7PM','8PM','9PM','10PM'];

      // Monthly trend
      const monthlyMap = new Map(MONTHS.map(m => [m, { bookings: 0, income: 0, lastYear: 0 }]));
      reservations.forEach(r => {
        if (!r.start_date) return;
        const d = new Date(r.start_date);
        if (d.getFullYear() !== thisYear) return;
        const key = MONTHS[d.getMonth()];
        const e = monthlyMap.get(key)!;
        e.bookings++;
        e.income += Number(r.rental_price ?? 0);
      });
      const monthly = MONTHS.map(m => ({ month: m, ...monthlyMap.get(m)! }));

      // Weekly this month / last month
      const weeklyThisMonth = [
        { week: 'Week 1', bookings: 0, income: 0 },
        { week: 'Week 2', bookings: 0, income: 0 },
        { week: 'Week 3', bookings: 0, income: 0 },
        { week: 'Week 4', bookings: 0, income: 0 },
      ];
      const weeklyLastMonth = [
        { week: 'Week 1', bookings: 0, income: 0 },
        { week: 'Week 2', bookings: 0, income: 0 },
        { week: 'Week 3', bookings: 0, income: 0 },
        { week: 'Week 4', bookings: 0, income: 0 },
      ];
      const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      const lastMonthYear = now.getMonth() === 0 ? thisYear - 1 : thisYear;
      reservations.forEach(r => {
        if (!r.start_date) return;
        const d = new Date(r.start_date);
        const weekIdx = Math.min(Math.floor((d.getDate() - 1) / 7), 3);
        if (d.getFullYear() === thisYear && d.getMonth() === thisMonth) {
          weeklyThisMonth[weekIdx].bookings++;
          weeklyThisMonth[weekIdx].income += Number(r.rental_price ?? 0);
        } else if (d.getFullYear() === lastMonthYear && d.getMonth() === lastMonth) {
          weeklyLastMonth[weekIdx].bookings++;
          weeklyLastMonth[weekIdx].income += Number(r.rental_price ?? 0);
        }
      });

      // Daily this week
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - (now.getDay() === 0 ? 6 : now.getDay() - 1));
      startOfWeek.setHours(0, 0, 0, 0);
      const dailyMap = new Map(DAYS_WEEK.map(d => [d, { bookings: 0, income: 0 }]));
      reservations.forEach(r => {
        if (!r.start_date) return;
        const d = new Date(r.start_date);
        if (d < startOfWeek) return;
        const dayIdx = d.getDay() === 0 ? 6 : d.getDay() - 1;
        const key = DAYS_WEEK[dayIdx];
        const e = dailyMap.get(key)!;
        e.bookings++;
        e.income += Number(r.rental_price ?? 0);
      });
      const daily = DAYS_WEEK.map(d => ({ day: d, ...dailyMap.get(d)! }));

      // Hourly today
      const hourlyMap = new Map(HOURS.map(h => [h, { bookings: 0, income: 0 }]));
      reservations.forEach(r => {
        if (!r.created_at) return;
        const d = new Date(r.created_at);
        if (d.toISOString().split('T')[0] !== todayStr) return;
        const h = d.getHours();
        if (h < 6 || h > 22) return;
        const key = h < 12 ? `${h}AM` : h === 12 ? '12PM' : `${h - 12}PM`;
        const e = hourlyMap.get(key);
        if (e) { e.bookings++; e.income += Number(r.rental_price ?? 0); }
      });
      const hourly = HOURS.map(h => ({ hour: h, ...hourlyMap.get(h)! }));

      setTrends({ hourly, daily, weeklyThisMonth, weeklyLastMonth, monthly });

      // ─── BUSIEST_DAYS ────────────────────────────────────────
      const dayCounts = new Array(7).fill(0);
      reservations.forEach(r => {
        if (!r.start_date) return;
        dayCounts[new Date(r.start_date).getDay()]++;
      });
      const totalDayBookings = dayCounts.reduce((a: number, b: number) => a + b, 0) || 1;
      setBusiestDays([1,2,3,4,5,6,0].map(i => ({
        day: DAYS_FULL[i],
        bookings: dayCounts[i],
        percent: Math.round(dayCounts[i] / totalDayBookings * 100),
      })));

      // ─── MONTHLY + YEARLY COMPARISON ────────────────────────
      const thisMonthRes = reservations.filter(r => r.start_date && r.start_date >= thisMonthStart);
      const lastMonthRes = reservations.filter(r => r.start_date && r.start_date >= lastMonthStart && r.start_date <= lastMonthEnd);
      const thisYearRes = reservations.filter(r => r.start_date && new Date(r.start_date).getFullYear() === thisYear);
      const lastYearRes = reservations.filter(r => r.start_date && new Date(r.start_date).getFullYear() === lastYear);

      function avgDur(resvs: RawRes[]) {
        const w = resvs.filter(r => r.start_date && r.end_date);
        if (!w.length) return 0;
        return Math.round(w.reduce((s, r) => s + (new Date(r.end_date!).getTime() - new Date(r.start_date!).getTime()) / 86400000, 0) / w.length * 10) / 10;
      }
      const avgRating = feedbackData.length ? Math.round(feedbackData.reduce((s, f) => s + Number(f.rating ?? 0), 0) / feedbackData.length * 10) / 10 : 0;

      setMonthlyComparison({
        thisMonth: { sales: thisMonthRes.length, income: thisMonthRes.reduce((s, r) => s + Number(r.rental_price ?? 0), 0), customers: new Set(thisMonthRes.map(r => r.user_id).filter(Boolean)).size, avgDuration: avgDur(thisMonthRes), satisfaction: avgRating, onTime: 0 },
        lastMonth: { sales: lastMonthRes.length, income: lastMonthRes.reduce((s, r) => s + Number(r.rental_price ?? 0), 0), customers: new Set(lastMonthRes.map(r => r.user_id).filter(Boolean)).size, avgDuration: avgDur(lastMonthRes), satisfaction: 0, onTime: 0 },
      });
      setYearlyComparison({
        thisYear: { totalSales: thisYearRes.length, totalIncome: thisYearRes.reduce((s, r) => s + Number(r.rental_price ?? 0), 0), totalCustomers: new Set(thisYearRes.map(r => r.user_id).filter(Boolean)).size, avgUtilization: 0 },
        lastYear: { totalSales: lastYearRes.length, totalIncome: lastYearRes.reduce((s, r) => s + Number(r.rental_price ?? 0), 0), totalCustomers: new Set(lastYearRes.map(r => r.user_id).filter(Boolean)).size, avgUtilization: 0 },
      });
    }
    fetchAnalytics();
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
          {activeTab === 'overview' && <OverviewTab dateRange={dateRange} kpiStats={kpiStats} trends={trends} bookingStatus={bookingStatus} topVehicles={topVehicles} />}
          {activeTab === 'sales' && <SalesTab dateRange={dateRange} trends={trends} salesByVehicle={salesByVehicle} voucherPerf={voucherPerf} />}
          {activeTab === 'fleet' && <FleetAnalyticsTab dateRange={dateRange} fleetVehicles={fleetVehicles} topVehicles={topVehicles} damageReports={damageReports} />}
          {activeTab === 'metrics' && <MetricsTab dateRange={dateRange} busiestDays={busiestDays} monthlyComparison={monthlyComparison} yearlyComparison={yearlyComparison} customerReviews={customerReviews} />}
        </div>
      </div>
    </RoleGuard>
  );
}
