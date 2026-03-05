'use client';

import { useState, useEffect } from 'react';
import { FaCar, FaCalendarAlt, FaClock, FaSpinner } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { Reservation } from '@/app/types/database';

const STATUS_STYLES: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    confirmed: 'bg-blue-100 text-blue-700',
    active: 'bg-green-100 text-green-700',
    completed: 'bg-gray-100 text-gray-700',
    cancelled: 'bg-red-100 text-red-700',
    rejected: 'bg-red-100 text-red-700',
};

export default function MyReservationsPage() {
    const { user } = useAuth();
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) return;
        async function load() {
            setIsLoading(true);
            setError(null);
            try {
                const { data, error: fetchErr } = await supabase
                    .from('reservations')
                    .select('*, car(brand, model, plate_number)')
                    .eq('user_id', user!.id)
                    .order('created_at', { ascending: false });

                if (fetchErr) throw fetchErr;
                setReservations((data as unknown as Reservation[]) ?? []);
            } catch (err) {
                console.error('Error fetching reservations:', err);
                setError('Unable to load your reservations. Please try again later.');
            } finally {
                setIsLoading(false);
            }
        }
        load();
    }, [user]);

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

    if (isLoading) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <FaSpinner className="w-12 h-12 text-primary animate-spin mx-auto" />
                    <p className="text-gray-600 font-medium">Loading your reservations...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">My Reservations</h1>
                <p className="text-gray-600 mt-1">View and manage your vehicle reservations</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {reservations.length === 0 && !error ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                        <FaCar className="w-8 h-8 text-gray-400" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">No Reservations Yet</h2>
                    <p className="text-gray-600">
                        You haven&apos;t made any reservations yet. Browse our cars to get started!
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reservations.map((reservation) => (
                        <div key={reservation.reservation_id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-primary/10 rounded-xl">
                                    <FaCar className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900">
                                        {reservation.car ? `${reservation.car.brand} ${reservation.car.model}` : 'Vehicle'}
                                    </h3>
                                    <p className="text-sm text-gray-500">
                                        {reservation.car?.plate_number ?? reservation.reference_code ?? ''}
                                    </p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                        <span className="flex items-center gap-1">
                                            <FaCalendarAlt className="w-3.5 h-3.5" />
                                            {formatDate(reservation.start_date)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FaClock className="w-3.5 h-3.5" />
                                            to {formatDate(reservation.end_date)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[reservation.status] ?? 'bg-gray-100 text-gray-700'}`}>
                                    {capitalize(reservation.status)}
                                </span>
                                {reservation.rental_price > 0 && (
                                    <span className="font-bold text-gray-900">
                                        ₱{reservation.rental_price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
