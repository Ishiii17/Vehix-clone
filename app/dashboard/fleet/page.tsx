'use client';

import { useState, useReducer, useEffect, useRef } from 'react';
import { FaCar, FaCheckCircle, FaBan, FaWrench } from 'react-icons/fa';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';

import { VehicleData, InspectionRecord, MaintenanceRecord, initialModalState, modalReducer } from './types';
import VehicleManagementTab from './components/VehicleManagementTab';
import VehicleInspectionsTab from './components/VehicleInspectionsTab';
import MaintenanceRecordsTab from './components/MaintenanceRecordsTab';
import {
    ViewVehicleModal, AddVehicleModal, SuccessModal,
    ViewMaintenanceModal, AddMaintenanceModal,
    ChangeVehicleStatusModal,
    ViewInspectionModal, EditInspectionModal, AddInspectionModal,
} from './components/VehicleModals';


export default function FleetPage() {
    const [activeTab, setActiveTab] = useState<'vehicle' | 'inspections' | 'maintenance'>('vehicle');
    const [searchQuery, setSearchQuery] = useState('');
    const [modals, dispatch] = useReducer(modalReducer, initialModalState);
    const {
        viewVehicle, editVehicle, showAddVehicle,
        maintenanceVehicle, showAddMaintenance, editRecord, viewRecord,
        viewInspection, editInspection, changeStatusVehicle,
        showAddInspection, successMessage,
    } = modals;

    const [vehicles, setVehicles] = useState<VehicleData[]>([]);
    const [fleetStats, setFleetStats] = useState({ totalVehicles: 0, available: 0, unavailable: 0, maintenance: 0 });
    const [inspections, setInspections] = useState<InspectionRecord[]>([]);
    const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const inspectionsFetched = useRef(false);
    const maintenanceFetched = useRef(false);

    async function fetchVehicles() {
        setIsLoading(true);
        const carRes = await supabase.from('car').select('car_id, brand, model, year, plate_number, capacity, transmission, fuel_type, rate_per_day, status, current_mileage');
        if (carRes.error) {
            console.error('fetchVehicles error:', carRes.error.message);
        } else if (carRes.data) {
            const mapped = carRes.data.map((c: Record<string, unknown>) => ({
                id: String(c.car_id ?? ''),
                brand: String(c.brand ?? ''),
                model: String(c.model ?? ''),
                year: Number(c.year ?? 0),
                licensePlate: String(c.plate_number ?? ''),
                mileage: c.current_mileage != null ? `${Number(c.current_mileage).toLocaleString()} km` : '0 km',
                status: c.status
                    ? String(c.status).charAt(0).toUpperCase() + String(c.status).slice(1)
                    : 'Available',
                transmission: String(c.transmission ?? ''),
                fuelType: String(c.fuel_type ?? ''),
                capacity: c.capacity != null ? `${c.capacity} seater` : '',
                dailyRate: Number(c.rate_per_day ?? 0),
                totalBookings: 0,
                upcomingBookings: 0,
                completedBookings: 0,
                cancellations: 0,
                totalSales: 0,
            }));
            setVehicles(mapped);
            setFleetStats({
                totalVehicles: mapped.length,
                available: mapped.filter(v => v.status === 'Available').length,
                unavailable: mapped.filter(v => v.status === 'Unavailable').length,
                maintenance: mapped.filter(v => v.status === 'Maintenance').length,
            });
        }
        setIsLoading(false);
    }

    async function fetchInspections() {
        const inspRes = await supabase.from('inspection').select('inspection_id, car_id, inspected_by, status, damages, comments, car(brand, model, plate_number)').order('inspection_id', { ascending: false });
        if (!inspRes.error && inspRes.data) {
            setInspections(inspRes.data.map((row: Record<string, unknown>) => {
                const car = Array.isArray(row.car) ? row.car[0] as Record<string, unknown> : row.car as Record<string, unknown> | null;
                return {
                    id: String(row.inspection_id ?? ''),
                    vehicleId: String(row.car_id ?? ''),
                    vehicleName: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : '',
                    licensePlate: car ? String(car.plate_number ?? '') : '',
                    inspectionDate: '',
                    inspectedBy: String(row.inspected_by ?? ''),
                    status: String(row.status ?? 'Pending'),
                    damages: String(row.damages ?? ''),
                    condition: '',
                    comments: String(row.comments ?? ''),
                };
            }));
        }
        inspectionsFetched.current = true;
    }

    async function fetchMaintenance() {
        const today = new Date().toISOString().split('T')[0];
        const maintRes = await supabase.from('maintenance').select('maintenance_id, car_id, service_type, description, cost, performed_by, schedule_date, date_performed, created_at, car(brand, model, plate_number)').order('created_at', { ascending: false });
        if (!maintRes.error && maintRes.data) {
            setMaintenanceRecords(maintRes.data.map((row: Record<string, unknown>) => {
                const car = Array.isArray(row.car) ? row.car[0] as Record<string, unknown> : row.car as Record<string, unknown> | null;
                const scheduledDate = String(row.schedule_date ?? '');
                const datePerformed = row.date_performed ? String(row.date_performed) : '';
                const costNum = Number(row.cost ?? 0);
                let status = 'Scheduled';
                if (datePerformed) { status = 'Completed'; }
                else if (scheduledDate && scheduledDate < today) { status = 'Overdue'; }
                return {
                    id: String(row.maintenance_id ?? ''),
                    vehicleId: String(row.car_id ?? ''),
                    vehicleName: car ? `${car.brand ?? ''} ${car.model ?? ''}`.trim() : '',
                    licensePlate: car ? String(car.plate_number ?? '') : '',
                    type: String(row.service_type ?? ''),
                    status,
                    description: String(row.description ?? ''),
                    scheduledDate: scheduledDate ? new Date(scheduledDate).toLocaleDateString('en-PH') : '',
                    datePerformed: datePerformed ? new Date(datePerformed).toLocaleDateString('en-PH') : 'Not performed',
                    cost: costNum > 0 ? `₱ ${costNum.toLocaleString()}` : '₱ 0.00',
                    performedBy: String(row.performed_by ?? 'Not Assigned'),
                    createdDate: String(row.created_at ?? ''),
                };
            }));
        }
        maintenanceFetched.current = true;
    }

    // Fetch vehicles on mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { void fetchVehicles(); }, []);

    // Lazy-fetch inspections/maintenance when their tab is first activated
    /* eslint-disable react-hooks/set-state-in-effect */
    useEffect(() => {
        if (activeTab === 'inspections' && !inspectionsFetched.current) {
            void fetchInspections();
        } else if (activeTab === 'maintenance' && !maintenanceFetched.current) {
            void fetchMaintenance();
        }
    }, [activeTab]);
    /* eslint-enable react-hooks/set-state-in-effect */


    const tabs = [
        { key: 'vehicle' as const, label: 'Vehicle Management' },
        { key: 'inspections' as const, label: 'Vehicle Inspections' },
        { key: 'maintenance' as const, label: 'Maintenance Records' },
    ];


    return (
        <RoleGuard requiredModule="fleet">
        <div className="space-y-6">

            {/* Page Title */}
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-gray-900">Fleet Management</h1>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200">
                {tabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-6 py-3 text-sm font-semibold transition-all duration-200 border-b-2 -mb-px ${activeTab === tab.key
                            ? 'text-gray-900 border-gray-900'
                            : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Stats Grid - Only show on Vehicle Management tab */}
            {activeTab === 'vehicle' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="border-t-4 border-blue-500"></div>
                        <div className="p-5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">Total Vehicle</span>
                                <FaCar className="w-5 h-5 text-blue-500" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{fleetStats.totalVehicles}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="border-t-4 border-green-500"></div>
                        <div className="p-5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">Available</span>
                                <FaCheckCircle className="w-5 h-5 text-green-500" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{fleetStats.available}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="border-t-4 border-red-500"></div>
                        <div className="p-5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">Unavailable</span>
                                <FaBan className="w-5 h-5 text-red-500" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{fleetStats.unavailable}</p>
                        </div>
                    </div>
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                        <div className="border-t-4 border-gray-400"></div>
                        <div className="p-5">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-semibold text-gray-700">Maintenance</span>
                                <FaWrench className="w-5 h-5 text-gray-400" />
                            </div>
                            <p className="text-3xl font-bold text-gray-900">{fleetStats.maintenance}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Active Tab Content */}
            {activeTab === 'vehicle' ? (
                <VehicleManagementTab
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onViewVehicle={(v) => dispatch({ type: 'VIEW_VEHICLE', payload: v })}
                    onEditVehicle={(v) => dispatch({ type: 'EDIT_VEHICLE', payload: v })}
                    onAddVehicle={() => dispatch({ type: 'ADD_VEHICLE' })}
                    onMaintenanceVehicle={(v) => dispatch({ type: 'SET_MAINTENANCE_VEHICLE', payload: v })}
                    vehicles={vehicles}
                />
            ) : activeTab === 'inspections' ? (
                <VehicleInspectionsTab
                    inspections={inspections}
                    onViewInspection={(i) => dispatch({ type: 'VIEW_INSPECTION', payload: i })}
                    onChangeStatus={(v) => dispatch({ type: 'CHANGE_STATUS', payload: v })}
                    onAddInspection={() => dispatch({ type: 'ADD_INSPECTION' })}
                />
            ) : (
                <MaintenanceRecordsTab
                    maintenanceRecords={maintenanceRecords}
                    onAddRecord={() => dispatch({ type: 'ADD_MAINTENANCE' })}
                    onViewRecord={(r) => dispatch({ type: 'VIEW_RECORD', payload: r })}
                />
            )}

            {/* View Vehicle Modal */}
            {viewVehicle && (
                <ViewVehicleModal
                    vehicle={viewVehicle}
                    onClose={() => dispatch({ type: 'CLOSE_VIEW_VEHICLE' })}
                    onEdit={() => dispatch({ type: 'EDIT_VEHICLE', payload: viewVehicle })}
                />
            )}

            {/* Add/Edit Vehicle Modal */}
            {(showAddVehicle || editVehicle) && (
                <AddVehicleModal
                    vehicle={editVehicle}
                    onClose={() => dispatch({ type: 'CLOSE_VEHICLE_FORM' })}
                    onSuccess={() => { fetchVehicles(); dispatch({ type: 'VEHICLE_FORM_SUCCESS', payload: editVehicle ? 'Vehicle updated successfully' : 'Vehicle added successfully' }); }}
                />
            )}

            {/* View Maintenance Record Modal */}
            {viewRecord && (
                <ViewMaintenanceModal
                    record={viewRecord}
                    onClose={() => dispatch({ type: 'CLOSE_VIEW_RECORD' })}
                    onEdit={() => dispatch({ type: 'EDIT_RECORD', payload: viewRecord })}
                />
            )}

            {/* Add / Edit Maintenance Record Modal */}
            {(maintenanceVehicle || showAddMaintenance || editRecord) && (
                <AddMaintenanceModal
                    preselectedVehicleId={maintenanceVehicle?.id}
                    existingRecord={editRecord}
                    vehicles={vehicles}
                    onClose={() => dispatch({ type: 'CLOSE_MAINTENANCE_FORM' })}
                    onSuccess={() => { fetchMaintenance(); dispatch({ type: 'MAINTENANCE_FORM_SUCCESS', payload: editRecord ? 'Maintenance record updated successfully' : 'Maintenance record created successfully' }); }}
                />
            )}

            {/* Change Vehicle Status Modal */}
            {changeStatusVehicle && (
                <ChangeVehicleStatusModal
                    vehicle={changeStatusVehicle}
                    onClose={() => dispatch({ type: 'CLOSE_STATUS' })}
                    onConfirm={(newStatus) => { fetchVehicles(); dispatch({ type: 'STATUS_SUCCESS', payload: `Vehicle status changed to ${newStatus}` }); }}
                />
            )}

            {/* View Inspection Modal */}
            {viewInspection && (
                <ViewInspectionModal
                    inspection={viewInspection}
                    onClose={() => dispatch({ type: 'CLOSE_VIEW_INSPECTION' })}
                    onEdit={() => dispatch({ type: 'EDIT_INSPECTION', payload: viewInspection })}
                />
            )}

            {/* Edit Inspection Modal */}
            {editInspection && (
                <EditInspectionModal
                    inspection={editInspection}
                    onClose={() => dispatch({ type: 'CLOSE_INSPECTION_FORM' })}
                    onSave={() => { fetchInspections(); dispatch({ type: 'INSPECTION_FORM_SUCCESS', payload: 'Inspection details updated successfully' }); }}
                />
            )}

            {/* Add New Inspection Modal */}
            {showAddInspection && (
                <AddInspectionModal
                    vehicles={vehicles}
                    onClose={() => dispatch({ type: 'CLOSE_ADD_INSPECTION' })}
                    onReject={() => dispatch({ type: 'CLOSE_ADD_INSPECTION' })}
                    onApprove={() => { fetchInspections(); dispatch({ type: 'ADD_INSPECTION_SUCCESS', payload: 'Inspection added successfully' }); }}
                />
            )}

            {/* Success Confirmation Modal */}
            {successMessage && (
                <SuccessModal
                    message={successMessage}
                    onClose={() => dispatch({ type: 'CLEAR_SUCCESS' })}
                />
            )}
        </div>
        </RoleGuard>
    );
}
