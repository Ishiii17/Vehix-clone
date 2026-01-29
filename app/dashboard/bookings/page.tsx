export default function BookingsPage() {
    return (
        <div className="p-8">
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                    Bookings Management
                </h2>
                <p className="text-gray-600 mb-6">
                    Welcome to the Bookings page. Here you can manage all vehicle bookings and reservations.
                </p>
                
                {/* Placeholder content */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-blue-800 mb-2">Active Bookings</h3>
                        <p className="text-3xl font-bold text-blue-600">24</p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-green-800 mb-2">Completed</h3>
                        <p className="text-3xl font-bold text-green-600">156</p>
                    </div>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                        <h3 className="text-xl font-semibold text-yellow-800 mb-2">Pending</h3>
                        <p className="text-3xl font-bold text-yellow-600">8</p>
                    </div>
                </div>

                <div className="mt-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <p className="text-gray-500 text-center">
                        📅 Bookings table and detailed management features coming soon...
                    </p>
                </div>
            </div>
        </div>
    );
}
