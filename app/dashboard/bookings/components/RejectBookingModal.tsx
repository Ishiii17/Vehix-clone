'use client';

import { useState } from 'react';
import { FaTimes } from 'react-icons/fa';
import { LuTriangleAlert } from 'react-icons/lu';
import { Booking } from '../types';

interface RejectBookingModalProps {
    booking: Booking;
    onClose: () => void;
    onCancel: () => void;
    onConfirm: (reason: string) => void;
}

export default function RejectBookingModal({ booking, onClose, onCancel, onConfirm }: RejectBookingModalProps) {
    const [reason, setReason] = useState('');

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md animate-[fadeInScale_0.2s_ease-out] overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-red-50 rounded-lg flex items-center justify-center">
                            <LuTriangleAlert className="w-4 h-4 text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold text-gray-900">Reject Reservation</h2>
                            <p className="text-xs text-gray-400 font-mono">{booking.id}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Reason for rejection</label>
                    <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Provide a reason for rejecting this reservation..."
                        rows={4}
                        className="w-full px-3.5 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500/20 focus:border-red-400 outline-none resize-none transition-all placeholder:text-gray-400"
                    />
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
                        onClick={() => onConfirm(reason)}
                        className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        disabled={!reason.trim()}
                    >
                        Confirm Rejection
                    </button>
                </div>
            </div>
        </div>
    );
}
