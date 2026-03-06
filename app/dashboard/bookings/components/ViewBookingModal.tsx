'use client';

import { FaTimes, FaUser, FaCalendarAlt, FaClock, FaMapMarkerAlt, FaMoneyBillWave, FaHashtag, FaFileAlt, FaSearch, FaTag } from 'react-icons/fa';
import { Booking, STATUS_STYLES } from '../types';

interface ViewBookingModalProps {
    booking: Booking;
    onClose: () => void;
    onReject: (booking: Booking) => void;
    onApprove: (booking: Booking) => void;
}

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function ViewBookingModal({ booking, onClose, onReject, onApprove }: ViewBookingModalProps) {
    const isPending = booking.status === 'Pending';
    const style = STATUS_STYLES[booking.status];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl animate-[fadeInScale_0.2s_ease-out] overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                            <FaUser className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">{booking.customer}</h2>
                            <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs text-gray-400 font-mono">{booking.id}</span>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${style.badge}`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                                    {booking.status}
                                </span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
                    {/* Vehicle */}
                    {booking.vehicle && (
                        <div className="bg-gray-50 rounded-lg px-4 py-3">
                            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Vehicle</span>
                            <p className="text-sm font-semibold text-gray-900 mt-0.5">{booking.vehicle}</p>
                        </div>
                    )}

                    {/* Schedule & Payment */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Schedule */}
                        <div>
                            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Rental Schedule</h3>
                            <div className="space-y-3">
                                <InfoRow icon={FaCalendarAlt} label="Start Date" value={formatDate(booking.startDate)} />
                                <InfoRow icon={FaCalendarAlt} label="End Date" value={formatDate(booking.endDate)} />
                                <InfoRow icon={FaClock} label="Start Time" value={booking.startTime || 'N/A'} />
                                <InfoRow icon={FaClock} label="End Time" value={booking.endTime || 'N/A'} />
                                <div className="border-t border-gray-100 pt-3">
                                    <InfoRow icon={FaMapMarkerAlt} label="Pick-Up" value={booking.pickUpLocation || 'N/A'} />
                                </div>
                                <InfoRow icon={FaFileAlt} label="Purpose" value={booking.purpose || 'N/A'} />
                            </div>
                        </div>

                        {/* Payment */}
                        <div>
                            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Payment</h3>
                            <div className="space-y-3">
                                <InfoRow icon={FaMoneyBillWave} label="Total Cost" value={booking.totalCost || booking.amount} />
                                {booking.discountApplied && (
                                    <InfoRow icon={FaTag} label="Discount Applied" value={`-${booking.discountApplied}`} highlight />
                                )}
                                <InfoRow icon={FaMoneyBillWave} label="Reservation Fee" value={booking.reservationFee || 'N/A'} />
                                <div className="border-t border-gray-100 pt-3">
                                    <InfoRow icon={FaHashtag} label="Reference #" value={booking.referenceNumber || 'N/A'} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Documents */}
                    <div>
                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Submitted Documents</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {['Government-issued ID', "Driver's License", 'Proof of Payment', 'Signed Contract'].map((doc) => (
                                <div key={doc} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2.5 group hover:bg-gray-100 transition-colors">
                                    <div className="flex items-center gap-2">
                                        <FaFileAlt className="w-3.5 h-3.5 text-gray-400" />
                                        <span className="text-xs text-gray-600">{doc}</span>
                                    </div>
                                    <button className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        <FaSearch className="w-2.5 h-2.5" />
                                        View
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                    {isPending ? (
                        <>
                            <button
                                onClick={() => onReject(booking)}
                                className="px-5 py-2 text-sm font-medium text-red-600 bg-white border border-gray-200 rounded-lg hover:bg-red-50 hover:border-red-200 transition-colors"
                            >
                                Reject
                            </button>
                            <button
                                onClick={() => onApprove(booking)}
                                className="px-5 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                            >
                                Approve
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={onClose}
                            className="px-5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Close
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function InfoRow({ icon: Icon, label, value, highlight }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; highlight?: boolean }) {
    return (
        <div className={`flex items-start gap-2.5 ${highlight ? 'bg-emerald-50 -mx-1 px-1 py-1 rounded-md' : ''}`}>
            <Icon className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${highlight ? 'text-emerald-500' : 'text-gray-400'}`} />
            <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className={`text-sm ${highlight ? 'text-emerald-700 font-medium' : 'text-gray-800'}`}>{value}</p>
            </div>
        </div>
    );
}
