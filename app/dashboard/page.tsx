'use client';

import Link from 'next/link';
import { FaDollarSign, FaCalendarCheck, FaCar, FaCheck, FaArrowUp, FaClock, FaExclamationTriangle, FaArrowRight, FaArrowDown } from 'react-icons/fa';

// ─── Sample Data ─────────────────────────────────────────────

const STATS = {
    totalSales: 1250000,
    totalBookings: 1234,
    totalVehicles: 45,
    activeRentals: 28,
    salesTrend: 12.5,
    bookingsTrend: 8.3,
    vehiclesAvailable: 17,
    rentalsChange: -3
};

const PENDING_COUNTS = {
    pendingBookings: 5,
    upcomingPickups: 3,
    pendingReturns: 2,
    overdueReturns: 1,
};



const RECENT_BOOKINGS = [
    { id: 'BK-2024-001', customer: 'John Doe', vehicle: 'Toyota Vios 2023', startDate: '2024-02-01', endDate: '2024-02-05', amount: 12500, status: 'confirmed' },
    { id: 'BK-2024-002', customer: 'Jane Smith', vehicle: 'Honda City 2024', startDate: '2024-02-03', endDate: '2024-02-10', amount: 18900, status: 'pending' },
    { id: 'BK-2024-003', customer: 'Mike Johnson', vehicle: 'Toyota Fortuner', startDate: '2024-01-28', endDate: '2024-02-02', amount: 35000, status: 'confirmed' },
    { id: 'BK-2024-004', customer: 'Sarah Williams', vehicle: 'Mitsubishi Xpander', startDate: '2024-02-05', endDate: '2024-02-08', amount: 9600, status: 'cancelled' },
    { id: 'BK-2024-005', customer: 'David Brown', vehicle: 'Suzuki Swift', startDate: '2024-02-02', endDate: '2024-02-06', amount: 8800, status: 'confirmed' },
];

const FLEET_STATUS = [
    { vehicle: 'Toyota Vios 2023', plateNumber: 'ABC-1234', status: 'available' },
    { vehicle: 'Honda City 2024', plateNumber: 'XYZ-5678', status: 'rented' },
    { vehicle: 'Toyota Fortuner', plateNumber: 'DEF-9012', status: 'rented' },
    { vehicle: 'Mitsubishi Xpander', plateNumber: 'GHI-3456', status: 'maintenance' },
    { vehicle: 'Suzuki Swift', plateNumber: 'JKL-7890', status: 'available' },
];

const VEHICLE_INSPECTIONS = [
    { date: '2024-02-01', vehicle: 'Toyota Vios 2023', plateNumber: 'ABC-1234', reviewedBy: 'John Mechanic', status: 'passed' },
    { date: '2024-02-01', vehicle: 'Honda City 2024', plateNumber: 'XYZ-5678', reviewedBy: 'Sarah Tech', status: 'passed' },
    { date: '2024-01-31', vehicle: 'Mitsubishi Xpander', plateNumber: 'GHI-3456', reviewedBy: 'Mike Inspector', status: 'failed' },
    { date: '2024-01-30', vehicle: 'Toyota Fortuner', plateNumber: 'DEF-9012', reviewedBy: 'John Mechanic', status: 'pending' },
    { date: '2024-01-29', vehicle: 'Suzuki Swift', plateNumber: 'JKL-7890', reviewedBy: 'Sarah Tech', status: 'passed' },
];

// ─── Status Styles ───────────────────────────────────────────

const STATUS_STYLES: Record<string, string> = {
    confirmed: 'bg-green-100 text-green-700 border-green-200',
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    available: 'bg-green-100 text-green-700 border-green-200',
    rented: 'bg-blue-100 text-blue-700 border-blue-200',
    maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
    passed: 'bg-green-100 text-green-700 border-green-200',
    failed: 'bg-red-100 text-red-700 border-red-200',
};



// ─── Component ───────────────────────────────────────────────

export default function AdminDashboardPage() {
    return (
        <div className="space-y-6">

            {/* ── Stats Grid ────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Sales */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-emerald-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-2xl text-emerald-600 shadow-sm border border-emerald-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaDollarSign className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold">
                                <FaArrowUp className="w-3 h-3" />
                                <span>{STATS.salesTrend}%</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Sales</h3>
                            <span className="text-3xl font-bold text-gray-900 tracking-tight">₱{STATS.totalSales.toLocaleString()}</span>
                            <p className="text-xs text-gray-400 font-medium pt-1">vs last month</p>
                        </div>
                    </div>
                </div>

                {/* Total Bookings */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-blue-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl text-blue-600 shadow-sm border border-blue-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCalendarCheck className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold">
                                <FaArrowUp className="w-3 h-3" />
                                <span>{STATS.bookingsTrend}%</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Bookings</h3>
                            <span className="text-3xl font-bold text-gray-900 tracking-tight">{STATS.totalBookings.toLocaleString()}</span>
                            <p className="text-xs text-gray-400 font-medium pt-1">Growth this month</p>
                        </div>
                    </div>
                </div>

                {/* Total Vehicles */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-purple-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-purple-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-purple-50 to-purple-100/50 rounded-2xl text-purple-600 shadow-sm border border-purple-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCar className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-50 border border-purple-100 text-purple-700 text-xs font-bold">
                                <span>{STATS.vehiclesAvailable} Avail</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Total Vehicles</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-gray-900 tracking-tight">{STATS.totalVehicles.toLocaleString()}</span>
                                <span className="text-sm text-gray-400 font-medium">fleet size</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
                                <div className="bg-purple-500 h-full rounded-full" style={{ width: `${(STATS.vehiclesAvailable / STATS.totalVehicles) * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-gray-400 font-medium pt-1">
                                {((STATS.vehiclesAvailable / STATS.totalVehicles) * 100).toFixed(0)}% available now
                            </p>
                        </div>
                    </div>
                </div>

                {/* Active Rentals */}
                <div className="group bg-white rounded-3xl p-6 border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.05)] hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 w-32 h-32 bg-orange-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-orange-50 rounded-full blur-3xl opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div className="relative">
                        <div className="flex justify-between items-start mb-6">
                            <div className="p-3.5 bg-gradient-to-br from-orange-50 to-orange-100/50 rounded-2xl text-orange-600 shadow-sm border border-orange-100/50 group-hover:scale-110 transition-transform duration-300">
                                <FaCheck className="w-6 h-6" />
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-orange-50 border border-orange-100 text-orange-700 text-xs font-bold">
                                <span>{((STATS.activeRentals / STATS.totalVehicles) * 100).toFixed(0)}% Util</span>
                            </div>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-gray-500 text-sm font-medium tracking-wide">Active Rentals</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-gray-900 tracking-tight">{STATS.activeRentals.toLocaleString()}</span>
                                <span className="text-sm text-gray-400 font-medium">on road</span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2 overflow-hidden">
                                <div className="bg-orange-500 h-full rounded-full" style={{ width: `${(STATS.activeRentals / STATS.totalVehicles) * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-gray-400 font-medium pt-1">Current ongoing trips</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Pending Action Counts ─────────────────── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-yellow-100 rounded-xl">
                        <FaClock className="w-5 h-5 text-yellow-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-yellow-800">{PENDING_COUNTS.pendingBookings}</p>
                        <p className="text-xs font-medium text-yellow-600">Pending Bookings</p>
                    </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-blue-100 rounded-xl">
                        <FaArrowUp className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-blue-800">{PENDING_COUNTS.upcomingPickups}</p>
                        <p className="text-xs font-medium text-blue-600">Upcoming Pickups</p>
                    </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-purple-100 rounded-xl">
                        <FaArrowDown className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-purple-800">{PENDING_COUNTS.pendingReturns}</p>
                        <p className="text-xs font-medium text-purple-600">Pending Returns</p>
                    </div>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
                    <div className="p-3 bg-red-100 rounded-xl">
                        <FaExclamationTriangle className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-red-800">{PENDING_COUNTS.overdueReturns}</p>
                        <p className="text-xs font-medium text-red-600">Overdue Returns</p>
                    </div>
                </div>
            </div>

            {/* ── Recent Bookings ───────────────────── */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-gray-900">Recent Bookings</h2>
                    <Link href="/dashboard/bookings" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                        View All <FaArrowRight className="w-3 h-3" />
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Booking ID</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {RECENT_BOOKINGS.map((booking) => (
                                <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{booking.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{booking.customer}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{booking.vehicle}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">₱{booking.amount.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[booking.status] || ''}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Fleet Status + Vehicle Inspections ────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Fleet Status */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Fleet Status</h2>
                        <Link href="/dashboard/fleet" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                            View All <FaArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Plate</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {FLEET_STATUS.map((vehicle, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3 text-sm text-gray-700">{vehicle.vehicle}</td>
                                        <td className="px-6 py-3 text-sm font-semibold text-gray-900">{vehicle.plateNumber}</td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[vehicle.status] || ''}`}>
                                                {vehicle.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Vehicle Inspections */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-lg font-bold text-gray-900">Vehicle Inspections</h2>
                        <Link href="/dashboard/fleet" className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors">
                            View All <FaArrowRight className="w-3 h-3" />
                        </Link>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Reviewed By</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {VEHICLE_INSPECTIONS.map((inspection, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-3 text-sm text-gray-700">{inspection.date}</td>
                                        <td className="px-6 py-3 text-sm text-gray-700">
                                            <div>{inspection.vehicle}</div>
                                            <div className="text-xs text-gray-500">{inspection.plateNumber}</div>
                                        </td>
                                        <td className="px-6 py-3 text-sm text-gray-700">{inspection.reviewedBy}</td>
                                        <td className="px-6 py-3">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${STATUS_STYLES[inspection.status] || ''}`}>
                                                {inspection.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
