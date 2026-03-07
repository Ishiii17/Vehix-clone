'use client';

import { FaTimes } from 'react-icons/fa';
import { LuCircleCheckBig } from 'react-icons/lu';
import { Booking } from '../types';

interface ApproveBookingModalProps {
    booking: Booking;
    onClose: () => void;
    onCancel: () => void;
    onConfirm: () => void;
}

export default function ApproveBookingModal({ booking, onClose, onCancel, onConfirm }: ApproveBookingModalProps) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md animate-[fadeInScale_0.2s_ease-out] overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
                            <LuCircleCheckBig className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-gray-900">Approve Reservation</h2>
                            <p className="text-xs text-gray-400 font-mono">{booking.id}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5">
                    <p className="text-sm text-gray-600 mb-4">
                        Are you sure you want to approve this reservation? This action cannot be undone.
                    </p>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3">
                        <p className="text-xs text-emerald-700">
                            Please verify all customer documents and payment information before approving.
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-100 bg-gray-50/50">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                        Confirm Approval
                    </button>
                </div>
            </div>
        </div>
    );
}
