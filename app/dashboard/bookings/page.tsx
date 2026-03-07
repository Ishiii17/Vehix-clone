'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { FaCalendarAlt, FaSearch, FaDownload } from 'react-icons/fa';
import { LuCalendarDays, LuActivity, LuClock, LuCircleCheckBig } from 'react-icons/lu';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';
import { logActivity } from '../../lib/logActivity';
import { Booking, BookingStatus, FilterTab, STATUS_STYLES } from './types';
import ViewBookingModal from './components/ViewBookingModal';
import RejectBookingModal from './components/RejectBookingModal';
import ApproveBookingModal from './components/ApproveBookingModal';

const ITEMS_PER_PAGE = 10;

export default function BookingsPage() {
    const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [viewBooking, setViewBooking] = useState<Booking | null>(null);
    const [rejectBooking, setRejectBooking] = useState<Booking | null>(null);
    const [approveBooking, setApproveBooking] = useState<Booking | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const filters: FilterTab[] = ['All', 'Pending', 'Active', 'Completed', 'Cancelled', 'Rejected'];

    const fetchBookings = useCallback(async () => {
        setIsLoading(true);
        const { data, error } = await supabase
            .from('reservations')
            .select(`
                reservation_id,
                reference_code,
                rental_price,
                status,
                start_date,
                end_date,
                start_time,
                end_time,
                pickup_location,
                voucher_discount_applied,
                users ( first_name, last_name ),
                car ( brand, model )
            `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('fetchBookings error:', error.message);
        } else if (data) {
            const capitalizeStatus = (s: string): BookingStatus => {
                const map: Record<string, BookingStatus> = { pending: 'Pending', active: 'Active', completed: 'Completed', cancelled: 'Cancelled', rejected: 'Rejected' };
                return map[s?.toLowerCase()] ?? 'Pending';
            };
            interface BookingRow {
                reservation_id: string;
                reference_code: string | null;
                rental_price: number | null;
                status: string | null;
                start_date: string | null;
                end_date: string | null;
                start_time: string | null;
                end_time: string | null;
                pickup_location: string | null;
                voucher_discount_applied: number | null;
                users: { first_name: string | null; last_name: string | null } | null;
                car: { brand: string; model: string } | null;
            }
            setBookings((data as unknown as BookingRow[]).map(r => {
                const customerName = r.users
                    ? `${r.users.first_name ?? ''} ${r.users.last_name ?? ''}`.trim()
                    : 'Unknown';
                const vehicleName = r.car
                    ? `${r.car.brand} ${r.car.model}`
                    : 'Unknown';
                return {
                    id: r.reference_code ?? r.reservation_id?.slice(0, 8).toUpperCase(),
                    reservation_id: r.reservation_id,
                    customer: customerName,
                    role: 'Renter',
                    vehicle: vehicleName,
                    startDate: r.start_date ?? '',
                    endDate: r.end_date ?? '',
                    amount: r.rental_price != null ? `₱${Number(r.rental_price).toLocaleString()}` : '₱0',
                    status: capitalizeStatus(r.status ?? 'pending'),
                    startTime: r.start_time ?? undefined,
                    endTime: r.end_time ?? undefined,
                    pickUpLocation: r.pickup_location ?? undefined,
                    discountApplied: r.voucher_discount_applied != null ? `₱${Number(r.voucher_discount_applied).toLocaleString()}` : undefined,
                    discountedPrice: (r.voucher_discount_applied != null && r.rental_price != null)
                        ? `₱${(Number(r.rental_price) - Number(r.voucher_discount_applied)).toLocaleString()}`
                        : undefined,
                };
            }));
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchBookings();
    }, [fetchBookings]);

    // ─── Handlers ────────────────────────────────────────────────

    async function handleApprove(booking: Booking) {
        const { error } = await supabase
            .from('reservations')
            .update({ status: 'active' })
            .eq('reservation_id', booking.reservation_id);

        if (error) {
            console.error('Approve error:', error.message);
            showToast(`Failed to approve booking ${booking.id}`, 'error');
            return;
        }
        showToast(`Booking ${booking.id} approved successfully`, 'success');
        logActivity({ activity: `Approved booking ${booking.id}`, category: 'booking', severity: 'info', status: 'success' });
        fetchBookings();
    }

    async function handleReject(booking: Booking, _reason: string) {
        const { error } = await supabase
            .from('reservations')
            .update({ status: 'rejected' })
            .eq('reservation_id', booking.reservation_id);

        if (error) {
            console.error('Reject error:', error.message);
            showToast(`Failed to reject booking ${booking.id}`, 'error');
            return;
        }
        showToast(`Booking ${booking.id} has been rejected`, 'success');
        logActivity({ activity: `Rejected booking ${booking.id}`, category: 'booking', severity: 'warning', status: 'success' });
        fetchBookings();
    }

    function showToast(message: string, type: 'success' | 'error') {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    }

    // ─── Computed ────────────────────────────────────────────────

    const bookingStats = useMemo(() => ({
        totalBookings: bookings.length,
        active: bookings.filter(b => b.status === 'Active').length,
        pending: bookings.filter(b => b.status === 'Pending').length,
        completed: bookings.filter(b => b.status === 'Completed').length,
    }), [bookings]);

    const filterCounts = useMemo(() => {
        const counts: Record<string, number> = { All: bookings.length };
        for (const b of bookings) {
            counts[b.status] = (counts[b.status] ?? 0) + 1;
        }
        return counts;
    }, [bookings]);

    const filteredBookings = useMemo(() => {
        let result = activeFilter === 'All' ? bookings : bookings.filter(b => b.status === activeFilter);
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            result = result.filter(b =>
                b.customer.toLowerCase().includes(q) ||
                b.vehicle.toLowerCase().includes(q) ||
                b.id.toLowerCase().includes(q)
            );
        }
        return result;
    }, [activeFilter, bookings, searchQuery]);

    const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
    const paginatedBookings = filteredBookings.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    // Reset to page 1 when filter/search changes
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCurrentPage(1);
    }, [activeFilter, searchQuery]);

    const formatTableDate = (dateStr: string) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    // ─── Render ──────────────────────────────────────────────────

    const stats = [
        { title: 'Total Bookings', value: bookingStats.totalBookings, icon: LuCalendarDays, color: 'text-blue-600', iconBg: 'bg-blue-50' },
        { title: 'Active', value: bookingStats.active, icon: LuActivity, color: 'text-emerald-600', iconBg: 'bg-emerald-50' },
        { title: 'Pending', value: bookingStats.pending, icon: LuClock, color: 'text-amber-600', iconBg: 'bg-amber-50' },
        { title: 'Completed', value: bookingStats.completed, icon: LuCircleCheckBig, color: 'text-violet-600', iconBg: 'bg-violet-50' },
    ];

    return (
        <RoleGuard requiredModule="bookings">
        <div className="p-6 lg:p-8 min-h-screen bg-gray-50/50">

            {/* Toast */}
            {toast && (
                <div className={`fixed top-6 right-6 z-70 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white transition-all ${
                    toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'
                }`}>
                    {toast.message}
                </div>
            )}

            {/* Page Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-semibold text-gray-900">Bookings</h1>
                <p className="text-sm text-gray-500 mt-1">Manage and track all customer reservations</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {stats.map((s) => {
                    const Icon = s.icon;
                    return (
                        <div key={s.title} className="bg-white rounded-xl border border-gray-200/80 p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm font-medium text-gray-500">{s.title}</span>
                                <div className={`w-9 h-9 ${s.iconBg} rounded-lg flex items-center justify-center`}>
                                    <Icon className={`w-[18px] h-[18px] ${s.color}`} />
                                </div>
                            </div>
                            <p className="text-3xl font-semibold text-gray-900">{s.value}</p>
                        </div>
                    );
                })}
            </div>

            {/* Table Card */}
            <div className="bg-white rounded-xl border border-gray-200/80 overflow-hidden">
                {/* Toolbar */}
                <div className="px-6 py-5 border-b border-gray-100">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-4">
                        <h2 className="text-lg font-semibold text-gray-900">Reservations</h2>
                        <div className="flex items-center gap-2">
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search bookings..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 w-64 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 outline-none transition-all bg-gray-50/50 placeholder:text-gray-400"
                                />
                            </div>
                            <button className="px-3.5 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-1.5">
                                <FaDownload className="w-3 h-3" />
                                Export
                            </button>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex gap-1 bg-gray-100/80 rounded-lg p-1 w-fit">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all duration-150 flex items-center gap-1.5 ${
                                    activeFilter === filter
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {filter}
                                <span className={`text-[11px] tabular-nums px-1.5 py-px rounded-md ${
                                    activeFilter === filter
                                        ? 'bg-gray-100 text-gray-600'
                                        : 'bg-gray-200/60 text-gray-500'
                                }`}>
                                    {filterCounts[filter] ?? 0}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    {isLoading ? (
                        <div className="p-16 text-center">
                            <div className="inline-flex items-center gap-3 text-gray-400">
                                <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                                <span className="text-sm">Loading bookings...</span>
                            </div>
                        </div>
                    ) : paginatedBookings.length === 0 ? (
                        <div className="px-6 py-20 text-center">
                            <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                                <FaCalendarAlt className="w-5 h-5 text-gray-400" />
                            </div>
                            <p className="text-sm font-medium text-gray-500 mb-0.5">No bookings found</p>
                            <p className="text-xs text-gray-400">
                                {searchQuery ? 'Try adjusting your search query.' : 'No bookings match the selected filter.'}
                            </p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    {['Booking ID', 'Customer', 'Vehicle', 'Start Date', 'End Date', 'Price', 'Status', ''].map(h => (
                                        <th key={h || 'actions'} className={`px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider ${
                                            h === 'Status' || h === '' ? 'text-center' : 'text-left'
                                        }`}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {paginatedBookings.map((booking) => {
                                    const style = STATUS_STYLES[booking.status];
                                    return (
                                        <tr key={booking.id} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="px-6 py-4">
                                                <span className="text-sm font-mono font-medium text-gray-900">{booking.id}</span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-700">{booking.customer}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{booking.vehicle}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{formatTableDate(booking.startDate)}</td>
                                            <td className="px-6 py-4 text-sm text-gray-500">{formatTableDate(booking.endDate)}</td>
                                            <td className="px-6 py-4">
                                                {booking.discountedPrice ? (
                                                    <div className="flex flex-col gap-0.5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[13px] text-gray-400 line-through decoration-gray-300">{booking.amount}</span>
                                                            <span className="text-[10px] font-medium text-emerald-600 bg-emerald-50 ring-1 ring-emerald-200 px-1.5 py-px rounded-full leading-tight">
                                                                -{booking.discountApplied}
                                                            </span>
                                                        </div>
                                                        <span className="text-sm font-semibold text-gray-900">{booking.discountedPrice}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-sm font-medium text-gray-900">{booking.amount}</span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${style.badge}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <button
                                                    onClick={() => setViewBooking(booking)}
                                                    className="text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                                >
                                                    View
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Pagination */}
                {!isLoading && filteredBookings.length > 0 && (
                    <div className="px-6 py-3.5 border-t border-gray-100 flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Showing <span className="font-medium text-gray-700">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span>
                            {' '}&ndash;{' '}
                            <span className="font-medium text-gray-700">{Math.min(currentPage * ITEMS_PER_PAGE, filteredBookings.length)}</span>
                            {' '}of{' '}
                            <span className="font-medium text-gray-700">{filteredBookings.length}</span>
                        </p>
                        {totalPages > 1 && (
                            <div className="flex items-center gap-1">
                                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                    Previous
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button key={page} onClick={() => setCurrentPage(page)}
                                        className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                                            currentPage === page ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                                        }`}>
                                        {page}
                                    </button>
                                ))}
                                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modals */}
            {viewBooking && (
                <ViewBookingModal
                    booking={viewBooking}
                    onClose={() => setViewBooking(null)}
                    onReject={(booking) => { setViewBooking(null); setRejectBooking(booking); }}
                    onApprove={(booking) => { setViewBooking(null); setApproveBooking(booking); }}
                />
            )}
            {rejectBooking && (
                <RejectBookingModal
                    booking={rejectBooking}
                    onClose={() => setRejectBooking(null)}
                    onCancel={() => { setRejectBooking(null); setViewBooking(rejectBooking); }}
                    onConfirm={(reason: string) => {
                        handleReject(rejectBooking, reason);
                        setRejectBooking(null);
                    }}
                />
            )}
            {approveBooking && (
                <ApproveBookingModal
                    booking={approveBooking}
                    onClose={() => setApproveBooking(null)}
                    onCancel={() => { setApproveBooking(null); setViewBooking(approveBooking); }}
                    onConfirm={() => {
                        handleApprove(approveBooking);
                        setApproveBooking(null);
                    }}
                />
            )}
        </div>
        </RoleGuard>
    );
}
