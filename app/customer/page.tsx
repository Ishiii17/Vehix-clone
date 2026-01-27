import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Customer Dashboard - VEHIX',
    description: 'Manage your bookings and account',
};

export default function CustomerDashboardPage() {
    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Customer Dashboard</h1>

                <div className="bg-white rounded-xl shadow-md p-8">
                    <p className="text-gray-600 text-center py-12">
                        Customer dashboard interface will be implemented here
                    </p>
                </div>
            </div>
        </div>
    );
}
