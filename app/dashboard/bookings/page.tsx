'use client';

import { useState, useMemo, useEffect } from 'react';
import { FaCalendarAlt, FaChartLine, FaCheckCircle, FaTimes, FaExclamationTriangle, FaSearch, FaFilePdf, FaUser, FaMapMarkerAlt, FaClock, FaHashtag, FaMoneyBillWave, FaFileAlt } from 'react-icons/fa';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';

type BookingStatus = 'Pending' | 'Active' | 'Completed' | 'Cancelled' | 'Rejected';
type FilterTab = 'All' | BookingStatus;

interface Booking {
    id: string;
    reservation_id: string;
    customer: string;
    role: string;
    vehicle: string;
    startDate: string;
    endDate: string;
    amount: string;
    status: BookingStatus;
    // Detail fields for the View modal
    facebookProfile?: string;
    startTime?: string;
    endTime?: string;
    pickUpLocation?: string;
    purpose?: string;
    // Payment fields
    totalCost?: string;
    reservationFee?: string;
    referenceNumber?: string;
}

const STATUS_STYLES: Record<BookingStatus, string> = {
    Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Active: 'bg-blue-100 text-blue-700 border-blue-200',
    Completed: 'bg-green-100 text-green-700 border-green-200',
    Cancelled: 'bg-red-100 text-red-700 border-red-200',
    Rejected: 'bg-red-100 text-red-700 border-red-200',
};

export default function BookingsPage() {
    const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
    const [successMessage, setSuccessMessage] = useState('');
    const [viewBooking, setViewBooking] = useState<Booking | null>(null);
    const [rejectBooking, setRejectBooking] = useState<Booking | null>(null);
    const [approveBooking, setApproveBooking] = useState<Booking | null>(null);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const filters: FilterTab[] = ['All', 'Pending', 'Active', 'Completed', 'Cancelled', 'Rejected'];

    async function fetchBookings() {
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
                };
            }));
        }
        setIsLoading(false);
    }

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchBookings();
    }, []);

    async function handleApprove(booking: Booking) {
        const { error } = await supabase
            .from('reservations')
            .update({ status: 'active' })
            .eq('reservation_id', booking.reservation_id);

        if (error) {
            console.error('Approve error:', error.message);
            showSuccess(`Failed to approve booking ${booking.id}`);
            return;
        }
        showSuccess(`Booking ${booking.id} approved successfully`);
        fetchBookings();
    }

    async function handleReject(booking: Booking, _reason: string) {
        const { error } = await supabase
            .from('reservations')
            .update({ status: 'rejected' })
            .eq('reservation_id', booking.reservation_id);

        if (error) {
            console.error('Reject error:', error.message);
            showSuccess(`Failed to reject booking ${booking.id}`);
            return;
        }
        showSuccess(`Booking ${booking.id} has been rejected`);
        fetchBookings();
    }

    const bookingStats = useMemo(() => ({
        totalBookings: bookings.length,
        active: bookings.filter(b => b.status === 'Active').length,
        pending: bookings.filter(b => b.status === 'Pending').length,
        completed: bookings.filter(b => b.status === 'Completed').length,
    }), [bookings]);

    const filteredBookings = useMemo(
        () => activeFilter === 'All' ? bookings : bookings.filter(b => b.status === activeFilter),
        [activeFilter, bookings]
    );

    const showSuccess = (message: string) => {
        setSuccessMessage(message);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    return (
        <RoleGuard requiredModule="bookings">
        <div className="space-y-6">

            {/* Page Title */}
            <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-orange-500">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Total Bookings</span>
                        <FaCalendarAlt className="w-4 h-4 text-orange-500" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{bookingStats.totalBookings}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-blue-400">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Active</span>
                        <FaChartLine className="w-4 h-4 text-blue-400" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{bookingStats.active}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-amber-700">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Pending</span>
                        <FaChartLine className="w-4 h-4 text-amber-700" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{bookingStats.pending}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-green-500">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Completed</span>
                        <FaCheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{bookingStats.completed}</p>
                </div>
            </div>

            {isLoading && (
                <div className="text-center py-8 text-gray-400 text-sm">Loading bookings...</div>
            )}

            {/* Reservations Section */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-400">
                    <h2 className="text-xl font-medium text-gray-900 mb-4">Reservations</h2>

                    {/* Filter Tabs */}
                    <div className="flex bg-gray-100 rounded-xl p-1 w-fit">
                        {filters.map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setActiveFilter(filter)}
                                className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${activeFilter === filter
                                    ? 'bg-white text-gray-900 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Bookings Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Booking ID</th>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Start Date</th>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">End Date</th>
                                <th className="px-3 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-3 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-3 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredBookings.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{booking.id}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{booking.customer}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{booking.vehicle}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{booking.startDate}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-700">{booking.endDate}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{booking.amount}</td>
                                    <td className="px-3 py-4 whitespace-nowrap text-center">
                                        <span className={`inline-block w-28 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status]}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-3 py-4 whitespace-nowrap text-center">
                                        <button
                                            onClick={() => setViewBooking(booking)}
                                            className="px-4 py-1.5 bg-gray-500 text-white text-xs font-bold rounded-lg hover:bg-gray-600 transition-colors"
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredBookings.length === 0 && (
                        <div className="px-6 py-12 text-center">
                            <p className="text-gray-400 text-sm">No bookings found for this filter.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* View Reservation Details Modal */}
            {viewBooking && (
                <ViewReservationModal
                    booking={viewBooking}
                    onClose={() => setViewBooking(null)}
                    onReject={(booking) => { setViewBooking(null); setRejectBooking(booking); }}
                    onApprove={(booking) => { setViewBooking(null); setApproveBooking(booking); }}
                />
            )}

            {/* Reject Reservation Modal */}
            {rejectBooking && (
                <RejectReservationModal
                    booking={rejectBooking}
                    onClose={() => setRejectBooking(null)}
                    onCancel={() => { setRejectBooking(null); setViewBooking(rejectBooking); }}
                    onConfirm={(reason: string) => {
                        handleReject(rejectBooking, reason);
                        setRejectBooking(null);
                    }}
                />
            )}

            {/* Approve Confirmation Modal */}
            {approveBooking && (
                <ApproveConfirmationModal
                    booking={approveBooking}
                    onClose={() => setApproveBooking(null)}
                    onCancel={() => { setApproveBooking(null); setViewBooking(approveBooking); }}
                    onConfirm={() => {
                        handleApprove(approveBooking);
                        setApproveBooking(null);
                    }}
                />
            )}

            {/* Success Confirmation Modal */}
            {successMessage && (
                <SuccessModal
                    message={successMessage}
                    onClose={() => setSuccessMessage('')}
                />
            )}
        </div>
        </RoleGuard>
    );
}


/* ───────────────────────────── View Reservation Details Modal ───────────────────────────── */
function ViewReservationModal({ booking, onClose, onReject, onApprove }: {
    booking: Booking;
    onClose: () => void;
    onReject: (booking: Booking) => void;
    onApprove: (booking: Booking) => void;
}) {
    // Format date for display
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    };

    const isPending = booking.status === 'Pending';

    const statusBadgeStyle: Record<string, string> = {
        Pending: 'bg-[#6b4c3b] text-white',
        Active: 'bg-blue-500 text-white',
        Completed: 'bg-green-500 text-white',
        Cancelled: 'bg-red-500 text-white',
        Rejected: 'bg-red-500 text-white',
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-gray-100 rounded-2xl shadow-2xl w-full max-w-2xl animate-[fadeInScale_0.3s_ease-out]">
                {/* Close (X) Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-1.5 bg-white rounded-full shadow-sm hover:bg-gray-100 transition-colors"
                >
                    <FaTimes className="w-4 h-4 text-gray-500" />
                </button>

                <div className="p-5 space-y-4">
                    {/* Customer Info Card */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <FaUser className="w-4 h-4 text-gray-500" />
                                <h3 className="text-lg font-bold text-gray-900">Customer Info</h3>
                            </div>
                            <span className={`inline-block px-4 py-1 rounded-full text-xs font-bold ${statusBadgeStyle[booking.status] || 'bg-gray-500 text-white'}`}>
                                {booking.status}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 mt-4">
                            <div className="w-11 h-11 bg-blue-500 rounded-full flex items-center justify-center">
                                <FaUser className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-900">{booking.customer}</p>
                                <p className="text-xs text-gray-500">{booking.role}</p>
                            </div>
                        </div>
                    </div>

                    {/* Rental Schedule & Payment Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Rental Schedule Card */}
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Rental Schedule</h3>
                            <div className="space-y-4">
                                {/* Start / End Date Row */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-2.5">
                                        <FaCalendarAlt className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Start Date</p>
                                            <p className="text-sm text-gray-600">{formatDate(booking.startDate)}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <FaCalendarAlt className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">End Date</p>
                                            <p className="text-sm text-gray-600">{formatDate(booking.endDate)}</p>
                                        </div>
                                    </div>
                                </div>
                                {/* Start / End Time Row */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-start gap-2.5">
                                        <FaClock className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Start Time</p>
                                            <p className="text-sm text-gray-600">{booking.startTime || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <FaClock className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">End Time</p>
                                            <p className="text-sm text-gray-600">{booking.endTime || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="border-t border-gray-900 pt-3 space-y-3">
                                    <div className="flex items-start gap-2.5">
                                        <FaMapMarkerAlt className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Pick-Up Location</p>
                                            <p className="text-sm text-gray-600">{booking.pickUpLocation || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <FaFileAlt className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Purpose</p>
                                            <p className="text-sm text-gray-600">{booking.purpose || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment Card */}
                        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Payment</h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-2.5">
                                    <FaMoneyBillWave className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Total Cost</p>
                                        <p className="text-sm text-gray-600">{booking.totalCost || booking.amount}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <FaMoneyBillWave className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Reservation fee</p>
                                        <p className="text-sm text-gray-600">{booking.reservationFee || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="border-t border-gray-900 pt-3">
                                    <div className="flex items-start gap-2.5">
                                        <FaHashtag className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Reference Number</p>
                                            <p className="text-sm text-gray-600">{booking.referenceNumber || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Submitted Documents Card */}
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Submitted Documents</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { label: 'Government-issued ID', type: 'photo' },
                                { label: "Driver's License", type: 'photo' },
                                { label: 'Proof of Payment', type: 'photo' },
                                { label: 'Signed Contract Agreement', type: 'photo' },
                            ].map((doc) => (
                                <div key={doc.label} className="flex items-center gap-2 bg-gray-50 rounded-lg p-3 border border-gray-200">
                                    <FaFileAlt className="w-4 h-4 text-blue-500 flex-shrink-0" />
                                    <span className="text-xs font-medium text-gray-700 flex-1 leading-tight">{doc.label}</span>
                                    <button className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap">
                                        <FaSearch className="w-2.5 h-2.5" />
                                        View Photo
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-center gap-3 px-5 py-3">
                    {isPending ? (
                        <>
                            <button
                                onClick={() => onReject(booking)}
                                className="px-8 py-2.5 bg-red-500 text-white text-sm font-bold rounded-full hover:bg-red-600 transition-colors"
                            >
                                Reject
                            </button>
                            <button
                                onClick={() => onApprove(booking)}
                                className="px-8 py-2.5 bg-green-500 text-white text-sm font-bold rounded-full hover:bg-green-600 transition-colors"
                            >
                                Approve
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={onClose}
                            className="px-8 py-2.5 bg-red-500 text-white text-sm font-bold rounded-full hover:bg-red-600 transition-colors"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}


/* ───────────────────────────── Reject Reservation Modal ───────────────────────────── */
function RejectReservationModal({ booking, onClose, onCancel, onConfirm }: {
    booking: Booking;
    onClose: () => void;
    onCancel: () => void;
    onConfirm: (reason: string) => void;
}) {
    const [reason, setReason] = useState('');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="flex items-start justify-between px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                            <FaExclamationTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Reject Reservation</h2>
                            <p className="text-sm text-gray-500">Booking ID: {booking.id}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                {/* Reason */}
                <div className="px-6 pb-5">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Reason for Rejection</label>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Please provide a detailed reason for rejecting this reservation..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none"
                    />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(reason)}
                        className="px-5 py-2 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                        disabled={!reason.trim()}
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}


/* ───────────────────────────── Approve Confirmation Modal ───────────────────────────── */
function ApproveConfirmationModal({ booking, onClose, onCancel, onConfirm }: {
    booking: Booking;
    onClose: () => void;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 animate-[fadeInScale_0.3s_ease-out]">
                <h3 className="text-lg font-bold text-gray-900 mb-2">Are you sure you want to approve reservation?</h3>
                <p className="text-sm text-gray-500 mb-6">
                    Please make sure all the information is correct before proceeding. This action cannot be undone.
                </p>

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-5 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-5 py-2 bg-green-500 text-white text-sm font-bold rounded-lg hover:bg-green-600 transition-colors"
                    >
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}


/* ───────────────────────────── Success Confirmation Modal ───────────────────────────── */
function SuccessModal({ message, onClose }: { message: string; onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center animate-[fadeInScale_0.3s_ease-out]">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaCheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Operation Completed</h3>
                <p className="text-sm text-gray-500 mb-5">{message}</p>
                <button
                    onClick={onClose}
                    className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Done
                </button>
            </div>
        </div>
    );
}