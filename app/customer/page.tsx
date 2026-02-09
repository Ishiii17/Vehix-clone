'use client';

import Link from 'next/link';
import { Fragment } from 'react';
import { FaCar, FaCalendarCheck } from 'react-icons/fa';

// Sample Data
const STATS = {
    totalBookings: 12,
    activeBookings: 2,
};

const CURRENT_BOOKINGS = [
    {
        id: 'BK-2024-001',
        vehicleModel: 'Toyota Vios 2023',
        plateNumber: 'ABC-1234',
        startDate: '2024-02-10',
        endDate: '2024-02-12',
        totalAmount: 5000,
        status: 'active'
    },
    {
        id: 'BK-2024-002',
        vehicleModel: 'Honda City 2024',
        plateNumber: 'DEF-5678',
        startDate: '2024-01-20',
        endDate: '2024-01-23',
        totalAmount: 15000,
        status: 'active'
    }
];

const RECENT_BOOKINGS = [
    {
        id: 'BK-2024-002',
        vehicleModel: 'Honda City 2024',
        plateNumber: 'XYZ-5678',
        startDate: '2024-01-20',
        endDate: '2024-01-23',
        inspectedBy: 'John Mechanic',
        vehiclePhoto: '/images/city.png', // Placeholder
        status: 'completed',
        inspectionPhotos: [
            '/images/inspection1.jpg',
            '/images/inspection2.jpg',
            '/images/inspection3.jpg',
            '/images/inspection4.jpg',
            '/images/inspection5.jpg'
        ]
    },
    {
        id: 'BK-2024-003',
        vehicleModel: 'Mitsubishi Xpander',
        plateNumber: 'MNO-9012',
        startDate: '2023-12-15',
        endDate: '2023-12-18',
        inspectedBy: 'Sarah Tech',
        vehiclePhoto: '/images/xpander.png', // Placeholder
        status: 'completed',
        inspectionPhotos: [
            '/images/inspection6.jpg',
            '/images/inspection7.jpg',
            '/images/inspection8.jpg',
            '/images/inspection9.jpg',
            '/images/inspection10.jpg'
        ]
    }
];

const STATUS_STYLES = {
    active: 'bg-green-100 text-green-700 border-green-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
};

export default function CustomerDashboardPage() {
    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Total Bookings */}
                <div className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Total Bookings</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1 tracking-tight">{STATS.totalBookings}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                        <FaCalendarCheck className="w-6 h-6" />
                    </div>
                </div>

                {/* Active Bookings */}
                <div className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center justify-between hover:-translate-y-1 transition-transform duration-300">
                    <div>
                        <p className="text-gray-500 text-sm font-medium">Active Bookings</p>
                        <h3 className="text-3xl font-bold text-gray-900 mt-1 tracking-tight">{STATS.activeBookings}</h3>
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
                            {CURRENT_BOOKINGS.map((booking, idx) => (
                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-8 py-5 text-sm font-bold text-gray-900">{booking.vehicleModel}</td>
                                    <td className="px-8 py-5 text-sm text-gray-500 font-mono">{booking.plateNumber}</td>
                                    <td className="px-8 py-5 text-sm text-gray-700">
                                        <div className="flex flex-col">
                                            <span className="font-medium">{booking.startDate}</span>
                                            <span className="text-xs text-gray-400">to {booking.endDate}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5 text-sm font-bold text-primary">₱{booking.totalAmount.toLocaleString()}</td>
                                    <td className="px-8 py-5">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status as keyof typeof STATUS_STYLES]}`}>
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
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Inspected By</th>
                                <th className="px-8 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {RECENT_BOOKINGS.map((booking) => (
                                <Fragment key={booking.id}>
                                    <tr className="hover:bg-gray-50/50 transition-colors border-l-4 border-transparent hover:border-gray-200">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900">{booking.vehicleModel}</p>
                                                    <p className="text-xs text-gray-500 font-mono">{booking.plateNumber}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-sm text-gray-700">
                                            <div className="flex flex-col">
                                                <span className="font-medium">{booking.startDate}</span>
                                                <span className="text-xs text-gray-400">to {booking.endDate}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-sm text-gray-700">
                                            <div className="flex items-center gap-2">
                                                {booking.inspectedBy}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status as keyof typeof STATUS_STYLES]}`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                    {/* Photos Row */}
                                    <tr className="bg-gray-50/30 border-b border-gray-100">
                                        <td colSpan={4} className="px-8 py-4 pt-1 pb-6">
                                            <div className="flex gap-6 overflow-x-auto pb-2 max-w-[820px]">
                                                {booking.inspectionPhotos?.map((photo, i) => (
                                                    <div key={i} className="w-64 h-64 bg-gray-200 rounded-xl relative shrink-0 overflow-hidden border border-gray-100 group cursor-pointer">
                                                        {/* Placeholder illustration for photo */}
                                                        <div className="absolute inset-0 flex items-center justify-center text-gray-400 bg-gray-100 group-hover:scale-110 transition-transform duration-500">
                                                            <FaCar className="w-8 h-8 opacity-20" />
                                                        </div>
                                                        {/* <Image src={photo} alt="Inspection" fill className="object-cover" /> */}
                                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                                    </div>
                                                ))}
                                            </div>
                                        </td>
                                    </tr>
                                </Fragment>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}