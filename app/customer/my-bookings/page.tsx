'use client';

import { useState, useEffect } from 'react';
import { FaCar, FaCalendarAlt, FaClock, FaSpinner } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Booking {
    id: string;
    vehicleModel: string;
    plateNumber: string;
    startDate: string;
    endDate: string;
    status: 'Pending' | 'Active' | 'Completed' | 'Cancelled';
    totalCost: string;
}

const STATUS_STYLES: Record<string, string> = {
    Pending: 'bg-yellow-100 text-yellow-700',
    Active: 'bg-green-100 text-green-700',
    Completed: 'bg-blue-100 text-blue-700',
    Cancelled: 'bg-red-100 text-red-700',
};

export default function MyBookingsPage() {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (user) fetchBookings();
    }, [user]);

    const fetchBookings = async () => {
        setIsLoading(true);
        setError(null);

        try {
            if (!user) return;

            const { data, error: fetchErr } = await supabase
                .from('bookings')
                .select('booking_id, vehicle_model, plate_number, start_date, end_date, status, total_cost')
                .eq('customer_id', user.id)
                .order('start_date', { ascending: false });

            if (fetchErr) throw fetchErr;

            setBookings((data ?? []).map((row: Record<string, unknown>) => ({
                id: row.booking_id as string,
                vehicleModel: row.vehicle_model as string,
                plateNumber: row.plate_number as string,
                startDate: row.start_date as string,
                endDate: row.end_date as string,
                status: row.status as Booking['status'],
                totalCost: row.total_cost as string,
            })));
        } catch (err) {
            console.error('Error fetching bookings:', err);
            setError('Unable to load your bookings. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <FaSpinner className="w-12 h-12 text-primary animate-spin mx-auto" />
                    <p className="text-gray-600 font-medium">Loading your bookings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
                <p className="text-gray-600 mt-1">View and manage your vehicle reservations</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {bookings.length === 0 && !error ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                        <FaCar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No Bookings Yet</h2>
                    <p className="text-gray-600">
                        You haven&apos;t made any bookings yet. Browse our cars to get started!
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <div key={booking.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-primary/10 rounded-xl">
                                    <FaCar className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">{booking.vehicleModel}</h3>
                                    <p className="text-sm text-gray-500">{booking.plateNumber}</p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <FaCalendarAlt className="w-3.5 h-3.5" />
                                            {booking.startDate}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FaClock className="w-3.5 h-3.5" />
                                            to {booking.endDate}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[booking.status] ?? 'bg-gray-100 text-gray-700'}`}>
                                    {booking.status}
                                </span>
                                {booking.totalCost && (
                                    <span className="font-bold text-gray-900">{booking.totalCost}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
