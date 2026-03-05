'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';
import { FaDollarSign, FaCalendarCheck, FaCar, FaCheck, FaArrowUp, FaClock, FaExclamationTriangle, FaArrowRight, FaArrowDown } from 'react-icons/fa';

// ─── Status Styles ───────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700 border-green-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    available: 'bg-green-100 text-green-700 border-green-200',
    rented: 'bg-blue-100 text-blue-700 border-blue-200',
    maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
    passed: 'bg-green-100 text-green-700 border-green-200',
    failed: 'bg-red-100 text-red-700 border-red-200',
    active: 'bg-blue-100 text-blue-700 border-blue-200',
};

// ─── Types ───────────────────────────────────────────────────

type Stats = {
    totalSales: number;
    totalBookings: number;
    totalVehicles: number;
    activeRentals: number;
    vehiclesAvailable: number;
};

type PendingCounts = {
    pendingBookings: number;
    upcomingPickups: number;
    pendingReturns: number;
    overdueReturns: number;
};

type RecentBooking = {
    id: string;
    customer: string;
    vehicle: string;
    amount: number;
    status: string;
};

type FleetItem = {
    vehicle: string;
    plateNumber: string;
    status: string;
};

type InspectionItem = {
    date: string;
    vehicle: string;
    plateNumber: string;
    reviewedBy: string;
    status: string;
};

// ─── Component ───────────────────────────────────────────────

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<Stats>({ totalSales: 0, totalBookings: 0, totalVehicles: 0, activeRentals: 0, vehiclesAvailable: 0 });
    const [pendingCounts, setPendingCounts] = useState<PendingCounts>({ pendingBookings: 0, upcomingPickups: 0, pendingReturns: 0, overdueReturns: 0 });
    const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
    const [fleetStatus, setFleetStatus] = useState<FleetItem[]>([]);
    const [inspections, setInspections] = useState<InspectionItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchDashboardData() {
            const today = new Date().toISOString().split('T')[0];

            const [reservationsRes, carRes, transactionsRes, inspectionsRes] = await Promise.all([
                supabase
                    .from('reservations')
                    .select('reservation_id, reference_code, status, start_date, end_date, rental_price, created_at, users(first_name, last_name), car(brand, model)')
                    .order('created_at', { ascending: false }),
                supabase.from('car').select('car_id, brand, model, plate_number, status'),
                supabase.from('transactions').select('amount'),
                supabase
                    .from('inspection')
                    .select('inspection_id, inspected_by, status, car(brand, model, plate_number)')
                    .order('inspection_id', { ascending: false })
                    .limit(5),
            ]);

            type RawCar = { brand: string | null; model: string | null; plate_number?: string | null };
            type RawReservation = { reservation_id: string; reference_code: string | null; status: string | null; start_date: string | null; end_date: string | null; rental_price: number | null; users: { first_name: string | null; last_name: string | null } | { first_name: string | null; last_name: string | null }[] | null; car: RawCar | RawCar[] | null };
            type RawCarRow = { car_id: string; brand: string | null; model: string | null; plate_number: string | null; status: string | null };
            type RawTransaction = { amount: number | null };
            type RawInspection = { inspection_id: string; inspected_by: string | null; status: string | null; car: RawCar | RawCar[] | null };

            const reservations = (reservationsRes.data ?? []) as RawReservation[];
            const cars = (carRes.data ?? []) as RawCarRow[];
            const transactions = (transactionsRes.data ?? []) as RawTransaction[];
            const inspectionData = (inspectionsRes.data ?? []) as RawInspection[];

            const totalSales = transactions.reduce((sum, t) => sum + Number(t.amount ?? 0), 0);
            const activeRentals = reservations.filter(r => r.status === 'active' || r.status === 'confirmed').length;
            const vehiclesAvailable = cars.filter(c => c.status === 'available').length;

            setStats({
                totalSales,
                totalBookings: reservations.length,
                totalVehicles: cars.length,
                activeRentals,
                vehiclesAvailable,
            });

            setPendingCounts({
                pendingBookings: reservations.filter(r => r.status === 'pending').length,
                upcomingPickups: reservations.filter(r => r.start_date === today).length,
                pendingReturns: reservations.filter(r => r.end_date === today && r.status === 'confirmed').length,
                overdueReturns: reservations.filter(r => r.end_date !== null && r.end_date < today && r.status === 'confirmed').length,
            });

            setRecentBookings(
                reservations.slice(0, 5).map(r => {
                    const user = Array.isArray(r.users) ? r.users[0] : r.users;
                    const car = Array.isArray(r.car) ? r.car[0] : r.car;
                    return {
                        id: r.reference_code ?? r.reservation_id.slice(0, 8).toUpperCase(),
                        customer: user ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() : 'Unknown',
                        vehicle: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : 'Unknown',
                        amount: Number(r.rental_price ?? 0),
                        status: r.status ?? 'pending',
                    };
                })
            );

            setFleetStatus(
                cars.slice(0, 5).map(c => ({
                    vehicle: `${c.brand ?? ''} ${c.model ?? ''}`.trim(),
                    plateNumber: c.plate_number ?? '',
                    status: c.status ?? 'available',
                }))
            );

            setInspections(
                inspectionData.map(i => {
                    const car = Array.isArray(i.car) ? i.car[0] : i.car;
                    return {
                        date: '',
                        vehicle: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : 'Unknown',
                        plateNumber: car?.plate_number ?? '',
                        reviewedBy: i.inspected_by ?? '',
                        status: i.status ?? 'pending',
                    };
                })
            );

            setIsLoading(false);
        }

        fetchDashboardData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* ── Stats Grid ────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Sales */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl text-emerald-600 shadow-sm border border-emerald-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaDollarSign className="w-6 h-6" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Sales</h3>
                            <span className="text-3xl font-bold text-gray-900 tracking-tight">₱{stats.totalSales.toLocaleString()}</span>
                            <p className="text-xs text-gray-400 font-medium pt-1">All time revenue</p>
                        </div>
                    </div>
                </div>

                {/* Total Bookings */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl text-blue-600 shadow-sm border border-blue-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCalendarCheck className="w-6 h-6" />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Bookings</h3>
                            <span className="text-3xl font-bold text-gray-900 tracking-tight">{stats.totalBookings.toLocaleString()}</span>
                            <p className="text-xs text-gray-400 font-medium pt-1">All reservations</p>
                        </div>
                    </div>
                </div>

                {/* Total Vehicles */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-purple-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-purple-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl text-purple-600 shadow-sm border border-purple-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCar className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 text-xs font-bold">
                                <span>{stats.vehiclesAvailable} Avail</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Vehicles</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-gray-900 tracking-tight">{stats.totalVehicles.toLocaleString()}</span>
                                <span className="text-sm text-gray-400 font-medium">fleet size</span>
                            </div>
                            {stats.totalVehicles > 0 && (
                                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
                                    <div className="bg-purple-500 h-full rounded-full" style={{ width: `${(stats.vehiclesAvailable / stats.totalVehicles) * 100}%` }}></div>
                                </div>
                            )}
                            <p className="text-xs text-gray-400 font-medium pt-1">
                                {stats.totalVehicles > 0 ? `${((stats.vehiclesAvailable / stats.totalVehicles) * 100).toFixed(0)}% available now` : 'No vehicles'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Active Rentals */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-orange-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-orange-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl text-orange-600 shadow-sm border border-orange-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCheck className="w-6 h-6" />
                            </div>
                            {stats.totalVehicles > 0 && (
                                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold">
                                    <span>{((stats.activeRentals / stats.totalVehicles) * 100).toFixed(0)}% Util</span>
                                </div>
                            )}
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Active Rentals</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-gray-900 tracking-tight">{stats.activeRentals.toLocaleString()}</span>
                                <span className="text-sm text-gray-400 font-medium">on road</span>
                            </div>
                            {stats.totalVehicles > 0 && (
                                <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
                                    <div className="bg-orange-500 h-full rounded-full" style={{ width: `${(stats.activeRentals / stats.totalVehicles) * 100}%` }}></div>
                                </div>
                            )}
                            <p className="text-xs text-gray-400 font-medium pt-1">Current ongoing trips</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Pending Action Counts ─────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-xl">
                        <FaClock className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-yellow-800">{pendingCounts.pendingBookings}</p>
                        <p className="text-xs font-medium text-yellow-600">Pending Bookings</p>
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-xl">
                        <FaArrowUp className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-blue-800">{pendingCounts.upcomingPickups}</p>
                        <p className="text-xs font-medium text-blue-600">Upcoming Pickups</p>
                    </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-purple-100 rounded-xl">
                        <FaArrowDown className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-purple-800">{pendingCounts.pendingReturns}</p>
                        <p className="text-xs font-medium text-purple-600">Pending Returns</p>
                    </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-red-100 rounded-xl">
                        <FaExclamationTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-red-800">{pendingCounts.overdueReturns}</p>
                        <p className="text-xs font-medium text-red-600">Overdue Returns</p>
                    </div>
                </div>
            </div>

            {/* ── Recent Bookings ───────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
                    <Link href="/dashboard/bookings" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                        View All <FaArrowRight className="w-3 h-3" />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    {recentBookings.length === 0 ? (
                        <p className="px-6 py-8 text-sm text-gray-400 text-center">No bookings yet.</p>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Booking ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {recentBookings.map((booking) => (
                                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{booking.id}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{booking.customer}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{booking.vehicle}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">₱{booking.amount.toLocaleString()}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status] || ''}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ── Fleet Status + Vehicle Inspections ────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Fleet Status */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Fleet Status</h2>
                        <Link href="/dashboard/fleet" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                            View All <FaArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        {fleetStatus.length === 0 ? (
                            <p className="px-6 py-8 text-sm text-gray-400 text-center">No vehicles in fleet.</p>
                        ) : (
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Plate</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {fleetStatus.map((vehicle, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-3 text-sm text-gray-700">{vehicle.vehicle}</td>
                                            <td className="px-6 py-3 text-sm font-semibold text-gray-900">{vehicle.plateNumber}</td>
                                            <td className="px-6 py-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[vehicle.status] || ''}`}>
                                                    {vehicle.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* Vehicle Inspections */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Vehicle Inspections</h2>
                        <Link href="/dashboard/fleet" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                            View All <FaArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        {inspections.length === 0 ? (
                            <p className="px-6 py-8 text-sm text-gray-400 text-center">No inspection records.</p>
                        ) : (
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reviewed By</th>
                                        <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {inspections.map((inspection, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-3 text-sm text-gray-700">
                                                <div>{inspection.vehicle}</div>
                                                {inspection.plateNumber && <div className="text-xs text-gray-500">{inspection.plateNumber}</div>}
                                            </td>
                                            <td className="px-6 py-3 text-sm text-gray-700">{inspection.reviewedBy || '—'}</td>
                                            <td className="px-6 py-3">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[inspection.status?.toLowerCase()] || ''}`}>
                                                    {inspection.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
