'use client';

import { FaTimes } from 'react-icons/fa';
import { BookingHistoryItem, STATUS_STYLES, formatDate } from '../types';

export default function BookingDetailsModal({ booking, onClose }: {
  booking: BookingHistoryItem;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full">
        <div className="border-b border-gray-200 px-8 py-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Booking Details</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <FaTimes className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Booking ID</label>
              <p className="text-lg font-bold text-gray-900 mt-1">{booking.id}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</label>
              <p className="mt-1">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status]}`}>
                  {booking.status}
                </span>
              </p>
            </div>
            <div className="col-span-2">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Vehicle</label>
              <p className="text-lg font-bold text-gray-900 mt-1">{booking.vehicle}</p>
              <p className="text-sm text-gray-500">Plate: {booking.plateNumber}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Start Date</label>
              <p className="text-gray-900 font-semibold mt-1">{formatDate(booking.startDate)}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">End Date</label>
              <p className="text-gray-900 font-semibold mt-1">{formatDate(booking.endDate)}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Pickup Location</label>
              <p className="text-gray-900 font-semibold mt-1">{booking.pickupLocation}</p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Return Location</label>
              <p className="text-gray-900 font-semibold mt-1">{booking.returnLocation}</p>
            </div>
            <div className="col-span-2 pt-4 border-t border-gray-200">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Total Amount</label>
              <p className="text-3xl font-bold text-primary mt-1">₱{booking.amount.toLocaleString()}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors font-semibold">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
