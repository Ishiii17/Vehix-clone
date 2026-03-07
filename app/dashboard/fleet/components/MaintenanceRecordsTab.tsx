'use client';

import { useState, useEffect, useMemo } from 'react';
import { FaSearch, FaFilter, FaPlus, FaEye, FaCheckCircle, FaCalendarAlt, FaWrench } from 'react-icons/fa';
import { MaintenanceRecord } from '../types';

const ITEMS_PER_PAGE = 10;

export default function MaintenanceRecordsTab({ maintenanceRecords, onAddRecord, onViewRecord }: { maintenanceRecords: MaintenanceRecord[]; onAddRecord: () => void; onViewRecord: (r: MaintenanceRecord) => void; }) {
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);


    const stats = useMemo(() => {
        let completed = 0, scheduled = 0, overdue = 0;
        for (const r of maintenanceRecords) {
            if (r.status === 'Completed') completed++;
            else if (r.status === 'Scheduled') scheduled++;
            else if (r.status === 'Overdue') overdue++;
        }
        return { completed, scheduled, overdue };
    }, [maintenanceRecords]);

    const filteredRecords = useMemo(() => maintenanceRecords.filter(r => {
        const matchesStatus = filterStatus === 'All' || r.status === filterStatus;
        const q = searchQuery.toLowerCase();
        const matchesSearch = r.vehicleName.toLowerCase().includes(q) ||
            r.id.toLowerCase().includes(q) ||
            r.licensePlate.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
    }), [maintenanceRecords, filterStatus, searchQuery]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { setCurrentPage(1); }, [filterStatus, searchQuery]);

    const totalPages = Math.ceil(filteredRecords.length / ITEMS_PER_PAGE);
    const paginatedRecords = filteredRecords.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);


    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return 'green';
            case 'Scheduled': return 'blue';
            case 'Overdue': return 'red';
            default: return 'gray';
        }
    };


    return (
        <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Completed</h3>
                            <p className="text-3xl font-bold mt-2">{stats.completed}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                            <FaCheckCircle className="text-green-500 w-5 h-5" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-500"></div>
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Scheduled</h3>
                            <p className="text-3xl font-bold mt-2">{stats.scheduled}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                            <FaCalendarAlt className="text-blue-500 w-4 h-4" />
                        </div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Overdue</h3>
                            <p className="text-3xl font-bold mt-2">{stats.overdue}</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            <FaWrench className="text-gray-500 w-4 h-4" />
                        </div>
                    </div>
                </div>
            </div>


            {/* Toolbar */}
            <div className="flex gap-3">
                <div className="relative flex-1 max-w-sm">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                </div>
                <button className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 font-medium flex items-center gap-2 hover:bg-gray-50">
                    <FaFilter className="w-3 h-3" />
                    Filter
                </button>
                <div className="flex-1"></div>
                <button
                    onClick={onAddRecord}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold flex items-center gap-2 hover:bg-blue-700"
                >
                    <FaPlus className="w-3 h-3" />
                    Add Record
                </button>
            </div>


            {/* Records Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paginatedRecords.map((record) => {
                    const color = getStatusColor(record.status!);
                    const borderClass = {
                        green: 'border-l-green-500',
                        blue: 'border-l-blue-500',
                        red: 'border-l-red-500',
                        gray: 'border-l-gray-500',
                    }[color];


                    const badgeClass = {
                        green: 'bg-green-500 text-white',
                        blue: 'bg-blue-500 text-white',
                        red: 'bg-red-500 text-white',
                        gray: 'bg-gray-500 text-white',
                    }[color];


                    return (
                        <div key={record.id} className={`bg-white rounded-lg shadow-sm border border-gray-200 border-l-4 p-5 ${borderClass}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-xl font-bold text-gray-900">{record.type}</h3>
                                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>
                                        {record.status}
                                    </span>
                                </div>
                                <button
                                    onClick={() => onViewRecord(record)}
                                    className="px-3 py-1.5 border border-gray-300 rounded text-sm font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                                >
                                    <FaEye className="w-3 h-3" />
                                    View
                                </button>
                            </div>


                            <div className="space-y-1 mb-6">
                                <p className="text-gray-900 font-medium">Maintenance ID: {record.id}</p>
                                <p className="text-gray-900 font-medium">Vehicle: {record.vehicleName} - {record.licensePlate}</p>
                            </div>


                            <div className="grid grid-cols-4 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500 text-xs mb-1">Schedule Date:</p>
                                    <p className="font-semibold text-gray-900">{record.scheduledDate}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs mb-1">Date Performed:</p>
                                    <p className="font-semibold text-gray-900">{record.datePerformed}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs mb-1">Performed By:</p>
                                    <p className="font-semibold text-gray-900">{record.performedBy}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500 text-xs mb-1">Cost:</p>
                                    <p className="font-semibold text-gray-900">{record.cost}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {filteredRecords.length > 0 && totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                        Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1}&ndash;{Math.min(currentPage * ITEMS_PER_PAGE, filteredRecords.length)} of {filteredRecords.length}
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
