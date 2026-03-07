'use client';

import { useState, useEffect, useMemo } from 'react';
import { FaSearch, FaFilter, FaPlus, FaEye } from 'react-icons/fa';
import { InspectionRecord, VehicleData } from '../types';

const ITEMS_PER_PAGE = 10;

export default function VehicleInspectionsTab({ inspections, onViewInspection, onChangeStatus, onAddInspection }: { inspections: InspectionRecord[]; onViewInspection: (i: InspectionRecord) => void; onChangeStatus: (v: VehicleData) => void; onAddInspection: () => void }) {
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);


    const filteredInspections = useMemo(() => inspections.filter(i => {
        const q = searchQuery.toLowerCase();
        return i.vehicleName.toLowerCase().includes(q) ||
            i.id.toLowerCase().includes(q) ||
            i.licensePlate.toLowerCase().includes(q);
    }), [inspections, searchQuery]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setCurrentPage(1); }, [searchQuery]);

    const totalPages = Math.ceil(filteredInspections.length / ITEMS_PER_PAGE);
    const paginatedInspections = filteredInspections.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);


    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Passed': return 'bg-green-500 text-white';
            case 'Pending': return 'bg-[#6b4c3b] text-white';
            case 'Failed': return 'bg-red-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };


    const getBorderStyle = (status: string) => {
        switch (status) {
            case 'Passed': return 'border-l-green-500';
            case 'Pending': return 'border-l-[#6b4c3b]';
            case 'Failed': return 'border-l-red-500';
            default: return 'border-l-gray-500';
        }
    };


    return (
        <div className="space-y-4">
            {/* Toolbar */}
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
                    onClick={onAddInspection}
                    className="flex items-center gap-2 px-4 py-2.5 bg-red-600 rounded-xl text-sm font-semibold text-white hover:bg-red-700 transition-all shadow-sm"
                >
                    <FaPlus className="w-3 h-3" />
                    Add New Inspection
                </button>
            </div>


            {/* Inspection Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedInspections.map((inspection) => (
                    <div key={inspection.id} className={`bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 p-5 ${getBorderStyle(inspection.status)}`}>
                        <div className="flex justify-between items-start mb-1">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{inspection.vehicleName} - {inspection.licensePlate}</h3>
                                <p className="text-sm font-medium text-gray-700">Inspection ID: {inspection.id}</p>
                            </div>
                            <button
                                onClick={() => onViewInspection(inspection)}
                                className="px-3 py-1.5 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                                <FaEye className="w-3 h-3" />
                                View
                            </button>
                        </div>


                        <div className="space-y-1 mt-4">
                            <p className="text-sm text-gray-700"><span className="font-semibold">Inspection Date:</span> {inspection.inspectionDate || '\u2014'}</p>
                            <p className="text-sm text-gray-700"><span className="font-semibold">Inspected by:</span> {inspection.inspectedBy || '\u2014'}</p>
                        </div>


                        <div className="mt-3 space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-700">Status:</span>
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${getStatusStyle(inspection.status)}`}>
                                    {inspection.status}
                                </span>
                            </div>
                            <p className="text-sm text-gray-700"><span className="font-semibold">Damages:</span> {inspection.damages}</p>
                            <p className="text-sm text-gray-700"><span className="font-semibold">Condition:</span> {inspection.condition}</p>
                        </div>
                    </div>
                ))}
            </div>

            {filteredInspections.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}&ndash;{Math.min(currentPage * ITEMS_PER_PAGE, filteredInspections.length)} of {filteredInspections.length}
                    </p>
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
                </div>
            )}
        </div>
    );
}
