'use client';

import { Fragment, useEffect, useState } from 'react';
import { FaCar, FaCalendarCheck } from 'react-icons/fa';
import { supabase } from '../lib/supabase';
import { useAuthState } from '../contexts/AuthContext';

type RawCar = { brand: string; model: string; plate_number: string | null } | null;

type RawRow = {
    reservation_id: string;
    reference_code: string | null;
    rental_price: number | null;
    status: string | null;
    start_date: string | null;
    end_date: string | null;
    car: RawCar | RawCar[];
};

interface CurrentBooking {
    id: string;
    vehicleModel: string;
    plateNumber: string;
    startDate: string;
    endDate: string;
    totalAmount: number;
    status: string;
}

interface RecentBooking {
    id: string;
    vehicleModel: string;
    plateNumber: string;
    startDate: string;
    endDate: string;
    status: string;
    inspectionPhotos: string[];
}

const STATUS_STYLES: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
};

function formatDate(iso: string) {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });
}

function resolveCarField(car: RawCar | RawCar[]): RawCar {
    return Array.isArray(car) ? car[0] ?? null : car;
}

export default function CustomerDashboardPage() {
    const { user } = useAuthState();
    const [currentBookings, setCurrentBookings] = useState<CurrentBooking[]>([]);
    const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
    const [stats, setStats] = useState({ totalBookings: 0, activeBookings: 0 });

    useEffect(() => {
        if (!user?.id) return;
        const userId = user.id;

        async function fetchCustomerData() {
            const { data, error } = await supabase
                .from('reservations')
                .select(`
                    reservation_id,
                    reference_code,
                    rental_price,
                    status,
                    start_date,
                    end_date,
                    car ( brand, model, plate_number )
                `)
                .eq('user_id', userId)
                .order('created_at', { ascending: false });

            if (error) {
                console.error('fetchCustomerData error:', error.message);
                return;
            }

            const all = (data ?? []) as RawRow[];
            const active = all.filter(r => r.status === 'active' || r.status === 'pending');
            const recent = all.filter(r => r.status === 'completed' || r.status === 'cancelled');

            setStats({ totalBookings: all.length, activeBookings: active.length });

            setCurrentBookings(active.map(r => {
                const car = resolveCarField(r.car);
                return {
                    id: r.reference_code ?? r.reservation_id,
                    vehicleModel: car ? `${car.brand} ${car.model}` : 'Vehicle',
                    plateNumber: car?.plate_number ?? '',
                    startDate: formatDate(r.start_date ?? ''),
                    endDate: formatDate(r.end_date ?? ''),
                    totalAmount: Number(r.rental_price ?? 0),
                    status: r.status ?? 'pending',
                };
            }));

            setRecentBookings(recent.slice(0, 5).map(r => {
                const car = resolveCarField(r.car);
                return {
                    id: r.reference_code ?? r.reservation_id,
                    vehicleModel: car ? `${car.brand} ${car.model}` : 'Vehicle',
                    plateNumber: car?.plate_number ?? '',
                    startDate: formatDate(r.start_date ?? ''),
                    endDate: formatDate(r.end_date ?? ''),
                    status: r.status ?? 'completed',
                    inspectionPhotos: [],
                };
            }));
        }

        fetchCustomerData();
    }, [user?.id]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1 tracking-tight">{stats.totalBookings}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                        <FaCalendarCheck className="w-6 h-6" />
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Active Bookings</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1 tracking-tight">{stats.activeBookings}</h3>
                    </div>
                    <div className="p-3 bg-green-50 text-green-600 rounded-2xl">
                        <FaCar className="w-6 h-6" />
                    </div>
                </div>
            </div>

            {/* Current Bookings Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Current Booking</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Vehicle Model</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Plate Number</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Rent Period</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Total Amount</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {currentBookings.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-8 py-12 text-center text-sm text-gray-400">No active bookings</td>
                                </tr>
                            ) : currentBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-8 py-5 text-sm font-bold text-gray-900">{booking.vehicleModel}</td>
                                    <td className="px-8 py-5 text-sm text-gray-500 font-mono">{booking.plateNumber || '—'}</td>
                                    <td className="px-8 py-5 text-sm text-gray-700">
                                        <div className="flex flex-col">
                                            <span className="font-medium">{booking.startDate}</span>
                                            <span className="text-xs text-gray-400">to {booking.endDate}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-sm font-bold text-primary">₱{booking.totalAmount.toLocaleString()}</td>
                                    <td className="px-8 py-5">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Bookings Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-8 py-6 border-b border-gray-100">
                    <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Vehicle</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Rent Period</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {recentBookings.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-8 py-12 text-center text-sm text-gray-400">No past bookings</td>
                                </tr>
                            ) : recentBookings.map((booking) => (
                                <Fragment key={booking.id}>
                                    <tr className="hover:bg-gray-50/50 transition-colors border-l-4 border-transparent hover:border-gray-200">
                                        <td className="px-8 py-5">
                                            <p className="text-sm font-bold text-gray-900">{booking.vehicleModel}</p>
                                            <p className="text-xs text-gray-500 font-mono">{booking.plateNumber || '—'}</p>
                                        </td>
                                        <td className="px-8 py-5 text-sm text-gray-700">
                                            <div className="flex flex-col">
                                                <span className="font-medium">{booking.startDate}</span>
                                                <span className="text-xs text-gray-400">to {booking.endDate}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                    {booking.inspectionPhotos.length > 0 && (
                                        <tr className="bg-gray-50/30 border-b border-gray-100">
                                            <td colSpan={3} className="px-8 pt-1 pb-6">
                                                <div className="flex gap-6 overflow-x-auto pb-2 max-w-[820px]">
                                                    {booking.inspectionPhotos.map((_photo, i) => (
                                                        <div key={i} className="w-64 h-64 bg-gray-200 rounded-xl relative shrink-0 overflow-hidden border border-gray-100 group cursor-pointer">
                                                            <div className="absolute inset-0 flex items-center justify-center text-gray-400 bg-gray-100 group-hover:scale-110 transition-transform duration-500">
                                                                <FaCar className="w-8 h-8 opacity-20" />
                                                            </div>
                                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                                        </div>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
