'use client';

import { useState, useMemo, useEffect } from 'react';
import { FaSearch, FaFilter, FaEdit, FaPlus, FaEye } from 'react-icons/fa';
import { VehicleData, VEHICLE_STATUS_STYLES } from '../types';

export default function VehicleManagementTab({
    searchQuery,
    setSearchQuery,
    onViewVehicle,
    onEditVehicle,
    onAddVehicle,
    onMaintenanceVehicle,
    vehicles,
}: {
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    onViewVehicle: (v: VehicleData) => void;
    onEditVehicle: (v: VehicleData) => void;
    onAddVehicle: () => void;
    onMaintenanceVehicle: (v: VehicleData) => void;
    vehicles: VehicleData[];
}) {
    const ITEMS_PER_PAGE = 10;
    const [currentPage, setCurrentPage] = useState(1);

    const filteredVehicles = useMemo(() =>
        vehicles.filter(v => {
            const q = searchQuery.toLowerCase();
            return (
                v.id.toLowerCase().includes(q) ||
                v.brand.toLowerCase().includes(q) ||
                v.model.toLowerCase().includes(q) ||
                v.licensePlate.toLowerCase().includes(q)
            );
        }),
        [searchQuery, vehicles]
    );

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setCurrentPage(1); }, [searchQuery]);

    const totalPages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE);
    const paginatedVehicles = filteredVehicles.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);


    return (
        <div className="space-y-4">
            {/* Search, Filter & Add Vehicle Row */}
            <div className="flex items-center gap-3">
                <div className="relative w-72">
                    <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all">
                    <FaFilter className="w-3.5 h-3.5" />
                    Filter
                </button>
                <div className="flex-1"></div>
                <button
                    onClick={onAddVehicle}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gray-900 rounded-xl text-sm font-semibold text-white hover:bg-gray-800 transition-all shadow-sm"
                >
                    <FaPlus className="w-3 h-3" />
                    Add Vehicle
                </button>
            </div>


            {/* Vehicle Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Vehicle ID</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Brand</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Model</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Year</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">License Plate</th>
                                <th className="px-6 py-3.5 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Milage</th>
                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3.5 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {paginatedVehicles.map((vehicle) => (
                                <tr key={vehicle.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{vehicle.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{vehicle.brand}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{vehicle.model}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{vehicle.year}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{vehicle.licensePlate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{vehicle.mileage}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${VEHICLE_STATUS_STYLES[vehicle.status] || 'bg-gray-100 text-gray-700'}`}>
                                            {vehicle.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <div className="flex items-center justify-center gap-3">
                                            <button
                                                onClick={() => onViewVehicle(vehicle)}
                                                className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                                                title="View"
                                            >
                                                <FaEye className="w-5 h-5" />
                                            </button>
                                            {/* Edit Button */}
                                            <button
                                                onClick={() => onEditVehicle(vehicle)}
                                                className="p-2 text-gray-500 hover:text-green-600 transition-colors"
                                                title="Edit"
                                            >
                                                <FaEdit className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredVehicles.length > 0 && (
                    <div className="px-6 py-3.5 border-t border-gray-200 flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}&ndash;{Math.min(currentPage * ITEMS_PER_PAGE, filteredVehicles.length)} of {filteredVehicles.length}
                        </p>
                        {totalPages > 1 && (
                            <div className="flex items-center gap-1">
                                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                    Previous
                                </button>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                    <button key={page} onClick={() => setCurrentPage(page)}
                                        className={`w-8 h-8 text-sm font-medium rounded-lg transition-colors ${
                                            currentPage === page ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'
                                        }`}>
                                        {page}
                                    </button>
                                ))}
                                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                                    className="px-3 py-1.5 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
