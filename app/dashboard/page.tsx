import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Admin Dashboard - VEHIX',
    description: 'Fleet management and administrative controls',
};

export default function AdminDashboardPage() {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Stats Cards Placeholders */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-gray-500 text-sm font-medium">Total Bookings</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">1,234</p>
                <span className="text-green-500 text-sm font-medium mt-2 inline-block">↑ 12% from last month</span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-gray-500 text-sm font-medium">Active Fleet</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">45</p>
                <span className="text-gray-500 text-sm font-medium mt-2 inline-block">85% utilization</span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-gray-500 text-sm font-medium">Revenue</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">₱850k</p>
                <span className="text-green-500 text-sm font-medium mt-2 inline-block">↑ 8% from last month</span>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-gray-500 text-sm font-medium">Pending Requests</h3>
                <p className="text-3xl font-bold text-gray-900 mt-2">12</p>
                <span className="text-orange-500 text-sm font-medium mt-2 inline-block">Requires attention</span>
            </div>
        </div>
    );
}
