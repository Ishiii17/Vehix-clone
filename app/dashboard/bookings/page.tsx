'use client';

import { useState } from 'react';
import { FaCalendarAlt, FaChartLine, FaCheckCircle, FaTimes, FaExclamationTriangle, FaSearch, FaFilePdf } from 'react-icons/fa';

// Placeholder data — replace with API calls
const BOOKING_STATS = {
    totalBookings: 6,
    active: 1,
    pending: 2,
    completed: 2,
};

type BookingStatus = 'Pending' | 'Active' | 'Completed' | 'Cancelled';
type FilterTab = 'All' | BookingStatus;

interface Booking {
    id: string;
    customer: string;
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
}

const BOOKINGS: Booking[] = [
    { id: 'BK001', customer: 'Juan Dela Cruz', vehicle: 'Toyota Vios', startDate: '2025-06-06', endDate: '2025-06-09', amount: '₱4,780', status: 'Active', facebookProfile: 'https://www.facebook.com/juan.delacruz', startTime: '8:00 AM', endTime: '8:00 AM', pickUpLocation: 'Ayala Center Cebu', purpose: 'Vacation trip in Cebu City' },
    { id: 'BK002', customer: 'John Smith', vehicle: 'Toyota Vios', startDate: '2025-06-08', endDate: '2025-01-09', amount: '₱5,000', status: 'Pending', facebookProfile: 'https://www.facebook.com/john.smith', startTime: '9:00 AM', endTime: '5:00 PM', pickUpLocation: 'SM City Cebu', purpose: 'Business trip' },
    { id: 'BK003', customer: 'John Doe', vehicle: 'Toyota Wigo', startDate: '2025-01-15', endDate: '2025-01-18', amount: '₱5,000', status: 'Completed', facebookProfile: 'https://www.facebook.com/john.doe', startTime: '10:00 AM', endTime: '6:00 PM', pickUpLocation: 'IT Park Cebu', purpose: 'Weekend getaway' },
    { id: 'BK004', customer: 'John Ian', vehicle: 'Toyota Wigo', startDate: '2025-01-15', endDate: '2025-01-18', amount: '₱5,000', status: 'Completed', facebookProfile: 'https://www.facebook.com/john.ian', startTime: '7:00 AM', endTime: '7:00 PM', pickUpLocation: 'Mactan Airport', purpose: 'Family reunion' },
    { id: 'BK005', customer: 'Maria Santos', vehicle: 'Toyota Innova', startDate: '2025-07-01', endDate: '2025-07-05', amount: '₱8,500', status: 'Pending', facebookProfile: 'https://www.facebook.com/maria.santos', startTime: '6:00 AM', endTime: '6:00 PM', pickUpLocation: 'Robinsons Galleria Cebu', purpose: 'Province visit' },
    { id: 'BK006', customer: 'Carlos Reyes', vehicle: 'Toyota Fortuner', startDate: '2025-03-10', endDate: '2025-03-12', amount: '₱12,000', status: 'Cancelled', facebookProfile: 'https://www.facebook.com/carlos.reyes', startTime: '8:00 AM', endTime: '8:00 AM', pickUpLocation: 'Cebu Business Park', purpose: 'Corporate event' },
];

const STATUS_STYLES: Record<BookingStatus, string> = {
    Pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Active: 'bg-blue-100 text-blue-700 border-blue-200',
    Completed: 'bg-green-100 text-green-700 border-green-200',
    Cancelled: 'bg-red-100 text-red-700 border-red-200',
};

export default function BookingsPage() {
    const [activeFilter, setActiveFilter] = useState<FilterTab>('All');
    const [successMessage, setSuccessMessage] = useState('');
    const [viewBooking, setViewBooking] = useState<Booking | null>(null);
    const [rejectBooking, setRejectBooking] = useState<Booking | null>(null);
    const [approveBooking, setApproveBooking] = useState<Booking | null>(null);

    const filters: FilterTab[] = ['All', 'Pending', 'Active', 'Completed', 'Cancelled'];

    const filteredBookings = activeFilter === 'All'
        ? BOOKINGS
        : BOOKINGS.filter(b => b.status === activeFilter);

    const showSuccess = (message: string) => {
        setSuccessMessage(message);
    };

    return (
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
                    <p className="text-4xl font-bold text-gray-900">{BOOKING_STATS.totalBookings}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-blue-400">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Active</span>
                        <FaChartLine className="w-4 h-4 text-blue-400" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{BOOKING_STATS.active}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-amber-700">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Pending</span>
                        <FaChartLine className="w-4 h-4 text-amber-700" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{BOOKING_STATS.pending}</p>
                </div>

                <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md transition-shadow border-t-4 border-t-green-500">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-500">Completed</span>
                        <FaCheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                    <p className="text-4xl font-bold text-gray-900">{BOOKING_STATS.completed}</p>
                </div>
            </div>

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
                    onConfirm={() => {
                        const id = rejectBooking.id;
                        setRejectBooking(null);
                        showSuccess(`Booking ${id} has been rejected`);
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
                        const id = approveBooking.id;
                        setApproveBooking(null);
                        showSuccess(`Booking ${id} approved successfully`);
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

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Reservation Details - {booking.id}</h2>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Customer Info */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Customer Info</h3>
                        <div className="border-t border-gray-200">
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Driver Name</span>
                                <span className="text-sm font-medium text-gray-900">{booking.customer}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Facebook Profile</span>
                                <span className="text-sm font-medium text-blue-600">{booking.facebookProfile || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Rental Schedule */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Rental Schedule</h3>
                        <div className="border-t border-gray-200">
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Start Date</span>
                                <span className="text-sm font-medium text-gray-900">{formatDate(booking.startDate)}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Start Time</span>
                                <span className="text-sm font-medium text-gray-900">{booking.startTime || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">End Date</span>
                                <span className="text-sm font-medium text-gray-900">{formatDate(booking.endDate)}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">End Time</span>
                                <span className="text-sm font-medium text-gray-900">{booking.endTime || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Pick-Up Location</span>
                                <span className="text-sm font-medium text-gray-900">{booking.pickUpLocation || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Purpose</span>
                                <span className="text-sm font-medium text-gray-900">{booking.purpose || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Submitted Documents */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Submitted Documents</h3>
                        <div className="border-t border-gray-200">
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Government-issued ID</span>
                                <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium">
                                    <FaSearch className="w-3 h-3" /> View Photo
                                </button>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Driver&apos;s License</span>
                                <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium">
                                    <FaSearch className="w-3 h-3" /> View Photo
                                </button>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Proof of Payment</span>
                                <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium">
                                    <FaSearch className="w-3 h-3" /> View Photo
                                </button>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Signed Contract Agreement</span>
                                <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium">
                                    <FaFilePdf className="w-3 h-3" /> View PDF
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-center gap-3 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={() => onReject(booking)}
                        className="px-6 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition-colors"
                    >
                        Reject
                    </button>
                    <button
                        onClick={() => onApprove(booking)}
                        className="px-6 py-2 bg-green-500 text-white text-sm font-bold rounded-lg hover:bg-green-600 transition-colors"
                    >
                        Approve
                    </button>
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
    onConfirm: () => void;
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
                        onClick={onConfirm}
                        className="px-5 py-2 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors"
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