'use client';


import { useState, useReducer, useMemo, useEffect } from 'react';
import { FaCar, FaSearch, FaFilter, FaEdit, FaWrench, FaPlus, FaTimes, FaCamera, FaCheckCircle, FaEye, FaBell, FaBan, FaMapMarkerAlt, FaCog, FaCalendarAlt } from 'react-icons/fa';
import RoleGuard from '../../components/dashboard/RoleGuard';
import { supabase } from '../../lib/supabase';


// Vehicle shape (used for type inference)
const VEHICLES: {
    id: string;
    brand: string;
    model: string;
    year: number;
    licensePlate: string;
    mileage: string;
    status: string;
    transmission: string;
    fuelType: string;
    capacity: string;
    dailyRate: number;
    totalBookings: number;
    upcomingBookings: number;
    completedBookings: number;
    cancellations: number;
    totalSales: number;
}[] = [];





const VEHICLE_STATUS_STYLES: Record<string, string> = {
    Available: 'bg-green-100 text-green-700 border-green-200',
    Unavailable: 'bg-red-100 text-red-700 border-red-200',
    Maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
};


const VEHICLE_ACTION_STYLES: Record<string, string> = {
    Available: 'bg-green-100 text-green-600 hover:bg-green-200',
    Unavailable: 'bg-red-100 text-red-600 hover:bg-red-200',
    Maintenance: 'bg-green-100 text-green-600 hover:bg-green-200',
};


type VehicleData = typeof VEHICLES[number];

type InspectionRecord = {
    id: string;
    vehicleId: string;
    vehicleName: string;
    licensePlate: string;
    inspectionDate: string;
    inspectedBy: string;
    status: string;
    damages: string;
    condition: string;
    comments: string;
};

type MaintenanceRecord = {
    id: string;
    vehicleId: string;
    vehicleName: string;
    licensePlate: string;
    type: string;
    status: string;
    description: string;
    scheduledDate: string;
    datePerformed: string;
    cost: string;
    performedBy: string;
    createdDate: string;
};

// ─── Modal State Reducer ────────────────────────────────────────────────────

type ModalState = {
    viewVehicle: VehicleData | null;
    editVehicle: VehicleData | null;
    showAddVehicle: boolean;
    maintenanceVehicle: VehicleData | null;
    showAddMaintenance: boolean;
    editRecord: MaintenanceRecord | null;
    viewRecord: MaintenanceRecord | null;
    viewInspection: InspectionRecord | null;
    editInspection: InspectionRecord | null;
    changeStatusVehicle: VehicleData | null;
    showAddInspection: boolean;
    successMessage: string;
};

type ModalAction =
    | { type: 'VIEW_VEHICLE'; payload: VehicleData }
    | { type: 'CLOSE_VIEW_VEHICLE' }
    | { type: 'EDIT_VEHICLE'; payload: VehicleData }
    | { type: 'ADD_VEHICLE' }
    | { type: 'CLOSE_VEHICLE_FORM' }
    | { type: 'VEHICLE_FORM_SUCCESS'; payload: string }
    | { type: 'SET_MAINTENANCE_VEHICLE'; payload: VehicleData }
    | { type: 'ADD_MAINTENANCE' }
    | { type: 'VIEW_RECORD'; payload: MaintenanceRecord }
    | { type: 'CLOSE_VIEW_RECORD' }
    | { type: 'EDIT_RECORD'; payload: MaintenanceRecord }
    | { type: 'CLOSE_MAINTENANCE_FORM' }
    | { type: 'MAINTENANCE_FORM_SUCCESS'; payload: string }
    | { type: 'CHANGE_STATUS'; payload: VehicleData }
    | { type: 'CLOSE_STATUS' }
    | { type: 'STATUS_SUCCESS'; payload: string }
    | { type: 'VIEW_INSPECTION'; payload: InspectionRecord }
    | { type: 'CLOSE_VIEW_INSPECTION' }
    | { type: 'EDIT_INSPECTION'; payload: InspectionRecord }
    | { type: 'CLOSE_INSPECTION_FORM' }
    | { type: 'INSPECTION_FORM_SUCCESS'; payload: string }
    | { type: 'ADD_INSPECTION' }
    | { type: 'CLOSE_ADD_INSPECTION' }
    | { type: 'ADD_INSPECTION_SUCCESS'; payload: string }
    | { type: 'CLEAR_SUCCESS' };

const initialModalState: ModalState = {
    viewVehicle: null,
    editVehicle: null,
    showAddVehicle: false,
    maintenanceVehicle: null,
    showAddMaintenance: false,
    editRecord: null,
    viewRecord: null,
    viewInspection: null,
    editInspection: null,
    changeStatusVehicle: null,
    showAddInspection: false,
    successMessage: '',
};

function modalReducer(state: ModalState, action: ModalAction): ModalState {
    switch (action.type) {
        // Vehicle
        case 'VIEW_VEHICLE': return { ...state, viewVehicle: action.payload };
        case 'CLOSE_VIEW_VEHICLE': return { ...state, viewVehicle: null };
        case 'EDIT_VEHICLE': return { ...state, editVehicle: action.payload, viewVehicle: null };
        case 'ADD_VEHICLE': return { ...state, showAddVehicle: true };
        case 'CLOSE_VEHICLE_FORM': return { ...state, showAddVehicle: false, editVehicle: null };
        case 'VEHICLE_FORM_SUCCESS': return { ...state, showAddVehicle: false, editVehicle: null, successMessage: action.payload };
        // Maintenance
        case 'SET_MAINTENANCE_VEHICLE': return { ...state, maintenanceVehicle: action.payload };
        case 'ADD_MAINTENANCE': return { ...state, showAddMaintenance: true };
        case 'VIEW_RECORD': return { ...state, viewRecord: action.payload };
        case 'CLOSE_VIEW_RECORD': return { ...state, viewRecord: null };
        case 'EDIT_RECORD': return { ...state, editRecord: action.payload, viewRecord: null };
        case 'CLOSE_MAINTENANCE_FORM': return { ...state, maintenanceVehicle: null, showAddMaintenance: false, editRecord: null };
        case 'MAINTENANCE_FORM_SUCCESS': return { ...state, maintenanceVehicle: null, showAddMaintenance: false, editRecord: null, successMessage: action.payload };
        // Status
        case 'CHANGE_STATUS': return { ...state, changeStatusVehicle: action.payload };
        case 'CLOSE_STATUS': return { ...state, changeStatusVehicle: null };
        case 'STATUS_SUCCESS': return { ...state, changeStatusVehicle: null, successMessage: action.payload };
        // Inspection
        case 'VIEW_INSPECTION': return { ...state, viewInspection: action.payload };
        case 'CLOSE_VIEW_INSPECTION': return { ...state, viewInspection: null };
        case 'EDIT_INSPECTION': return { ...state, editInspection: action.payload, viewInspection: null };
        case 'CLOSE_INSPECTION_FORM': return { ...state, editInspection: null };
        case 'INSPECTION_FORM_SUCCESS': return { ...state, editInspection: null, successMessage: action.payload };
        case 'ADD_INSPECTION': return { ...state, showAddInspection: true };
        case 'CLOSE_ADD_INSPECTION': return { ...state, showAddInspection: false };
        case 'ADD_INSPECTION_SUCCESS': return { ...state, showAddInspection: false, successMessage: action.payload };
        // Success modal
        case 'CLEAR_SUCCESS': return { ...state, successMessage: '' };
        default: return state;
    }
}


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

    const [vehicles, setVehicles] = useState<typeof VEHICLES>([]);
    const [fleetStats, setFleetStats] = useState({ totalVehicles: 0, available: 0, unavailable: 0, maintenance: 0 });
    const [inspections, setInspections] = useState<InspectionRecord[]>([]);
    const [maintenanceRecords, setMaintenanceRecords] = useState<MaintenanceRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    async function fetchFleet() {
        setIsLoading(true);
        const today = new Date().toISOString().split('T')[0];

            const [carRes, inspRes, maintRes] = await Promise.all([
                supabase.from('car').select('car_id, brand, model, year, plate_number, capacity, transmission, fuel_type, rate_per_day, status, current_mileage'),
                supabase.from('inspection').select('inspection_id, car_id, inspected_by, status, damages, comments, car(brand, model, plate_number)').order('inspection_id', { ascending: false }),
                supabase.from('maintenance').select('maintenance_id, car_id, service_type, description, cost, performed_by, schedule_date, date_performed, created_at, car(brand, model, plate_number)').order('created_at', { ascending: false }),
            ]);

            if (carRes.error) {
                console.error('fetchFleet error:', carRes.error.message);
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

            setIsLoading(false);
    }

    useEffect(() => {
        fetchFleet();
    }, []);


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
                    {/* Total Vehicle */}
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


                    {/* Available */}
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


                    {/* Unavailable */}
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


                    {/* Maintenance */}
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
                    onSuccess={() => { fetchFleet(); dispatch({ type: 'VEHICLE_FORM_SUCCESS', payload: editVehicle ? 'Vehicle updated successfully' : 'Vehicle added successfully' }); }}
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
                    onSuccess={() => { fetchFleet(); dispatch({ type: 'MAINTENANCE_FORM_SUCCESS', payload: editRecord ? 'Maintenance record updated successfully' : 'Maintenance record created successfully' }); }}
                />
            )}


            {/* Change Vehicle Status Modal */}
            {changeStatusVehicle && (
                <ChangeVehicleStatusModal
                    vehicle={changeStatusVehicle}
                    onClose={() => dispatch({ type: 'CLOSE_STATUS' })}
                    onConfirm={(newStatus) => { fetchFleet(); dispatch({ type: 'STATUS_SUCCESS', payload: `Vehicle status changed to ${newStatus}` }); }}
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
                    onSave={() => { fetchFleet(); dispatch({ type: 'INSPECTION_FORM_SUCCESS', payload: 'Inspection details updated successfully' }); }}
                />
            )}


            {/* Add New Inspection Modal */}
            {showAddInspection && (
                <AddInspectionModal
                    vehicles={vehicles}
                    onClose={() => dispatch({ type: 'CLOSE_ADD_INSPECTION' })}
                    onReject={() => dispatch({ type: 'CLOSE_ADD_INSPECTION' })}
                    onApprove={() => { fetchFleet(); dispatch({ type: 'ADD_INSPECTION_SUCCESS', payload: 'Inspection added successfully' }); }}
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




function VehicleManagementTab({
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
                            {filteredVehicles.map((vehicle) => (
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
            </div>
        </div>
    );
}






function MaintenanceRecordsTab({ maintenanceRecords, onAddRecord, onViewRecord }: { maintenanceRecords: MaintenanceRecord[]; onAddRecord: () => void; onViewRecord: (r: MaintenanceRecord) => void; }) {
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');


    const stats = {
        completed: maintenanceRecords.filter(r => r.status === 'Completed').length,
        scheduled: maintenanceRecords.filter(r => r.status === 'Scheduled').length,
        overdue: maintenanceRecords.filter(r => r.status === 'Overdue').length,
    };


    const filteredRecords = maintenanceRecords.filter(r => {
        const matchesStatus = filterStatus === 'All' || r.status === filterStatus;
        const matchesSearch = r.vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.licensePlate.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });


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
                {filteredRecords.map((record) => {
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
        </div>
    );
}






// View Maintenance Modal
function ViewMaintenanceModal({ record, onClose, onEdit }: { record: MaintenanceRecord; onClose: () => void; onEdit: () => void }) {


    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Completed': return 'green';
            case 'Scheduled': return 'blue';
            case 'Overdue': return 'red';
            default: return 'gray';
        }
    };


    const color = getStatusColor(record.status!);
    const badgeClass = {
        green: 'bg-green-500 text-white',
        blue: 'bg-blue-500 text-white',
        red: 'bg-red-500 text-white',
        gray: 'bg-gray-500 text-white',
    }[color];


    const labelStyle = "block text-sm font-bold text-gray-700 mb-1";
    const valueStyle = "w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 shadow-sm";


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Maintenance Record Details</h2>
                        <p className="text-lg font-bold text-gray-900 mt-1">#{record.id}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FaTimes className="w-6 h-6 text-gray-500" />
                    </button>
                </div>


                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Vehicle */}
                    <div>
                        <label className={labelStyle}>Vehicle</label>
                        <div className={valueStyle}>{record.vehicleName} - {record.licensePlate}</div>
                    </div>


                    {/* Service Type */}
                    <div>
                        <label className={labelStyle}>Service Type</label>
                        <div className={valueStyle}>{record.type}</div>
                    </div>


                    {/* Date Performed */}
                    <div>
                        <label className={labelStyle}>Date Performed</label>
                        <div className={valueStyle}>{record.datePerformed}</div>
                    </div>


                    {/* Scheduled Date */}
                    <div>
                        <label className={labelStyle}>Scheduled Date</label>
                        <div className={valueStyle}>{record.scheduledDate}</div>
                    </div>


                    {/* Cost */}
                    <div>
                        <label className={labelStyle}>Cost</label>
                        <div className={valueStyle}>{record.cost.replace('₱ ', '')}</div>
                    </div>


                    {/* Status */}
                    <div>
                        <label className={labelStyle}>Status</label>
                        <div className="flex items-center">
                            <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold ${badgeClass}`}>
                                {record.status}
                            </span>
                        </div>
                    </div>


                    {/* Description */}
                    <div className="md:col-span-1">
                        <label className={labelStyle}>Description</label>
                        <div className={`${valueStyle} h-auto min-h-[42px]`}>{record.description}</div>
                    </div>


                    {/* Performed By */}
                    <div>
                        <label className={labelStyle}>Performed by</label>
                        <div className={valueStyle}>{record.performedBy}</div>
                    </div>
                </div>


                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                    <button
                        onClick={onEdit}
                        className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                    >
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
}


// View Vehicle Modal
function ViewVehicleModal({ vehicle, onClose, onEdit }: { vehicle: VehicleData; onClose: () => void; onEdit: () => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Vehicle Information | #{vehicle.id}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>


                <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                    {/* Top Section */}
                    <div className="flex gap-4 items-start">
                        <div className="w-32 h-24 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                            {/* Placeholder Check for Image */}
                            <div className="w-full h-full flex items-center justify-center bg-gray-50">
                                <FaCar className="w-8 h-8 text-gray-300" />
                            </div>
                        </div>
                        <div className="flex-1 space-y-1">
                            <h3 className="font-bold text-gray-900">{vehicle.brand} {vehicle.model} {vehicle.year}</h3>
                            <p className="text-sm text-gray-600">Plate Number: <span className="font-semibold text-gray-900">{vehicle.licensePlate}</span></p>
                            <div className="pt-1">
                                <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold uppercase border ${VEHICLE_STATUS_STYLES[vehicle.status]}`}>
                                    {vehicle.status}
                                </span>
                            </div>
                        </div>
                    </div>


                    <hr className="border-gray-100" />


                    {/* Basic Information */}
                    <div>
                        <h4 className="text-base font-bold text-gray-900 mb-3">Basic Information</h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Brand</span><span className="font-medium text-gray-900">{vehicle.brand}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Model</span><span className="font-medium text-gray-900">{vehicle.model}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Year</span><span className="font-medium text-gray-900">{vehicle.year}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Mileage</span><span className="font-medium text-gray-900">{vehicle.mileage}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Transmission</span><span className="font-medium text-gray-900">{vehicle.transmission}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Fuel Type</span><span className="font-medium text-gray-900">{vehicle.fuelType}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Capacity</span><span className="font-medium text-gray-900">{vehicle.capacity}</span></div>
                        </div>
                    </div>


                    <hr className="border-gray-100" />


                    {/* Booking Statistics */}
                    <div>
                        <h4 className="text-base font-bold text-gray-900 mb-3">Booking Statistics</h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between"><span className="text-gray-500">Total Bookings</span><span className="font-medium text-gray-900">{vehicle.totalBookings || 0}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Upcoming Bookings</span><span className="font-medium text-gray-900">{vehicle.upcomingBookings || 0}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Completed Bookings</span><span className="font-medium text-gray-900">{vehicle.completedBookings || 0}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Cancellations</span><span className="font-medium text-gray-900">{vehicle.cancellations || 0}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Daily Rate</span><span className="font-medium text-gray-900">₱ {vehicle.dailyRate?.toLocaleString()}</span></div>
                            <div className="flex justify-between"><span className="text-gray-500">Total Sales Generated</span><span className="font-medium text-gray-900">₱ {vehicle.totalSales?.toLocaleString()}</span></div>
                        </div>
                    </div>
                </div>


                {/* Footer Actions */}
                <div className="bg-gray-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-gray-100">
                    <button className="px-4 py-2 bg-gray-500 text-white text-sm font-semibold rounded-lg hover:bg-gray-600 transition-colors">
                        Maintenance History
                    </button>
                    <button onClick={onEdit} className="px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors">
                        Edit
                    </button>
                    <button onClick={onClose} className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}


// Add / Edit Vehicle Modal
function AddVehicleModal({ vehicle, onClose, onSuccess }: { vehicle?: VehicleData | null; onClose: () => void; onSuccess: () => void }) {
    const [brand, setBrand] = useState(vehicle?.brand || '');
    const [model, setModel] = useState(vehicle?.model || '');
    const [year, setYear] = useState(vehicle?.year ? String(vehicle.year) : '');
    const [licensePlate, setLicensePlate] = useState(vehicle?.licensePlate || '');
    const [mileage, setMileage] = useState(vehicle?.mileage || '');
    const [status, setStatus] = useState(vehicle?.status || '');
    const [transmission, setTransmission] = useState(vehicle?.transmission || '');
    const [fuelType, setFuelType] = useState(vehicle?.fuelType || '');
    const [capacity, setCapacity] = useState(vehicle?.capacity || '');
    const [dailyRate, setDailyRate] = useState(vehicle?.dailyRate ? String(vehicle.dailyRate) : '');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    const isEditing = !!vehicle;

    async function handleSave() {
        setSaveError('');
        if (!brand.trim() || !model.trim() || !year || !licensePlate.trim() || !transmission || !fuelType || !capacity || !dailyRate) {
            setSaveError('Please fill in all required fields.');
            return;
        }
        setSaving(true);
        try {
            const parsedCapacity = parseInt(capacity) || 0;
            const parsedMileage = parseFloat(mileage.replace(/[^0-9.]/g, '')) || 0;
            const row = {
                brand, model,
                year: Number(year) || 0,
                plate_number: licensePlate,
                current_mileage: parsedMileage,
                status: (status || 'available').toLowerCase(),
                transmission, fuel_type: fuelType,
                capacity: parsedCapacity,
                rate_per_day: Number(dailyRate) || 0,
            };
            let error;
            if (isEditing) {
                ({ error } = await supabase.from('car').update(row).eq('car_id', vehicle!.id));
            } else {
                ({ error } = await supabase.from('car').insert(row));
            }
            if (error) { setSaveError(error.message); return; }
            onSuccess();
        } catch (err: any) {
            setSaveError(err?.message || 'Unexpected error');
        } finally {
            setSaving(false);
        }
    }


    const inputStyle = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all";
    const labelStyle = "block text-sm font-semibold text-gray-900 mb-1.5";


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>


                <div className="p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Left Column: Photo Upload */}
                    <div className="md:col-span-4">
                        <div className="w-full aspect-[4/3] bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-gray-400 transition-all group">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                <FaCamera className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-sm font-semibold text-gray-900">Upload car photo</p>
                            <p className="text-xs text-gray-500 mt-1">Maximum size: 50MB</p>
                        </div>
                    </div>


                    {/* Right Column: Form Fields */}
                    <div className="md:col-span-8 space-y-5">
                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelStyle}>Brand</label>
                                <input type="text" placeholder="Enter vehicle brand" value={brand} onChange={e => setBrand(e.target.value)} className={inputStyle} />
                            </div>
                            <div>
                                <label className={labelStyle}>Model</label>
                                <input type="text" placeholder="Enter vehicle model" value={model} onChange={e => setModel(e.target.value)} className={inputStyle} />
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelStyle}>Year</label>
                                <input type="number" placeholder="Enter year of manufacture" value={year} onChange={e => setYear(e.target.value)} className={inputStyle} />
                            </div>
                            <div>
                                <label className={labelStyle}>License Plate</label>
                                <input type="text" placeholder="Enter license plate number" value={licensePlate} onChange={e => setLicensePlate(e.target.value)} className={inputStyle} />
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelStyle}>Mileage</label>
                                <input type="number" placeholder="Enter mileage" value={mileage} onChange={e => setMileage(e.target.value)} className={inputStyle} />
                            </div>
                            <div>
                                <label className={labelStyle}>Transmission</label>
                                <select value={transmission} onChange={e => setTransmission(e.target.value)} className={inputStyle}>
                                    <option value="">Select transmission</option>
                                    <option value="Automatic">Automatic</option>
                                    <option value="Manual">Manual</option>
                                    <option value="CVT">CVT</option>
                                </select>
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelStyle}>Fuel Type</label>
                                <select value={fuelType} onChange={e => setFuelType(e.target.value)} className={inputStyle}>
                                    <option value="">Select fuel type</option>
                                    <option value="Gasoline">Gasoline</option>
                                    <option value="Diesel">Diesel</option>
                                    <option value="Electric">Electric</option>
                                    <option value="Hybrid">Hybrid</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelStyle}>Capacity</label>
                                <select value={capacity} onChange={e => setCapacity(e.target.value)} className={inputStyle}>
                                    <option value="">Select capacity</option>
                                    <option value="2 seater">2 seater</option>
                                    <option value="4 seater">4 seater</option>
                                    <option value="5 seater">5 seater</option>
                                    <option value="7 seater">7 seater</option>
                                    <option value="8+ seater">8+ seater</option>
                                </select>
                            </div>
                        </div>


                        <div className="grid grid-cols-2 gap-5">
                            <div>
                                <label className={labelStyle}>Status</label>
                                <select value={status} onChange={e => setStatus(e.target.value)} className={inputStyle}>
                                    <option value="">Select status</option>
                                    <option value="Available">Available</option>
                                    <option value="Unavailable">Unavailable</option>
                                    <option value="Maintenance">Maintenance</option>
                                </select>
                            </div>
                            <div>
                                <label className={labelStyle}>Daily Rate</label>
                                <input type="number" placeholder="Set daily rental rate" value={dailyRate} onChange={e => setDailyRate(e.target.value)} className={inputStyle} />
                            </div>
                        </div>
                    </div>
                </div>


                {saveError && (
                    <div className="mx-8 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
                )}

                {/* Footer Buttons */}
                <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Cancel
                    </button>
                    <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                        {saving ? 'Saving...' : isEditing ? 'Update Vehicle' : 'Add Vehicle'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// Success Modal
function SuccessModal({ message, onClose }: { message: string; onClose: () => void }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 3000);
        return () => clearTimeout(timer);
    }, [onClose]);


    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center animate-[fadeInScale_0.3s_ease-out]">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaCheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Operation Completed</h3>
                <p className="text-sm text-gray-500 mb-5">{message}</p>
                <button
                    onClick={onClose}
                    className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors"
                >
                    Done
                </button>
            </div>
        </div>
    );
}


// Add / Edit Maintenance Modal
function AddMaintenanceModal({ preselectedVehicleId, existingRecord, vehicles, onClose, onSuccess }: { preselectedVehicleId?: string; existingRecord?: MaintenanceRecord | null; vehicles: VehicleData[]; onClose: () => void; onSuccess: () => void }) {
    const [vehicleId, setVehicleId] = useState(existingRecord?.vehicleId || preselectedVehicleId || '');
    const [type, setType] = useState(existingRecord?.type || '');
    const [status, setStatus] = useState(existingRecord?.status || 'Scheduled');
    const [description, setDescription] = useState(existingRecord?.description || '');
    const [scheduledDate, setScheduledDate] = useState(existingRecord?.scheduledDate || '');
    const [datePerformed, setDatePerformed] = useState(existingRecord?.datePerformed === 'Not performed' ? '' : (existingRecord?.datePerformed || ''));
    const [cost, setCost] = useState(existingRecord?.cost || '');
    const [performedBy, setPerformedBy] = useState(existingRecord?.performedBy === 'Not Assigned' ? '' : (existingRecord?.performedBy || ''));
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    const isEditing = !!existingRecord;

    async function handleSave() {
        setSaveError('');
        if (!vehicleId || !type || !scheduledDate) {
            setSaveError('Please fill in Vehicle, Type, and Scheduled Date.');
            return;
        }
        setSaving(true);
        try {
            const parsedCost = parseFloat(cost.replace(/[^0-9.]/g, '')) || 0;
            const row = {
                car_id: vehicleId,
                service_type: type,
                description,
                cost: parsedCost,
                performed_by: performedBy,
                schedule_date: scheduledDate || null,
                date_performed: datePerformed || null,
            };
            let error;
            if (isEditing) {
                ({ error } = await supabase.from('maintenance').update(row).eq('maintenance_id', existingRecord!.id));
            } else {
                ({ error } = await supabase.from('maintenance').insert(row));
            }
            if (error) { setSaveError(error.message); return; }
            onSuccess();
        } catch (err: any) {
            setSaveError(err?.message || 'Unexpected error');
        } finally {
            setSaving(false);
        }
    }
    const inputStyle = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all";
    const labelStyle = "block text-sm font-semibold text-gray-900 mb-1.5";


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Maintenance Record' : 'Add Maintenance Record'}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>


                <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Vehicle <span className="text-red-500">*</span></label>
                            <select value={vehicleId} onChange={e => setVehicleId(e.target.value)} className={inputStyle} disabled={!!preselectedVehicleId}>
                                <option value="">Select vehicle</option>
                                {vehicles.map(v => (
                                    <option key={v.id} value={v.id}>{v.brand} {v.model} - {v.licensePlate}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelStyle}>Type <span className="text-red-500">*</span></label>
                            <select value={type} onChange={e => setType(e.target.value)} className={inputStyle}>
                                <option value="">Select type</option>
                                <option value="Oil Change">Oil Change</option>
                                <option value="Tire Rotation">Tire Rotation</option>
                                <option value="Inspection">Inspection</option>
                                <option value="Repair">Repair</option>
                            </select>
                        </div>
                    </div>




                    <div>
                        <label className={labelStyle}>Description</label>
                        <textarea
                            rows={3}
                            placeholder="Describe the maintenance..."
                            value={description}
                            onChange={e => setDescription(e.target.value)}
                            className={inputStyle}
                        />
                    </div>


                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Status</label>
                            <select value={status} onChange={e => setStatus(e.target.value)} className={inputStyle}>
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed</option>
                                <option value="Overdue">Overdue</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelStyle}>Cost</label>
                            <input type="number" placeholder="e.g. 4000" value={cost} onChange={e => setCost(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Scheduled Date <span className="text-red-500">*</span></label>
                            <input type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} className={inputStyle} />
                        </div>
                        <div>
                            <label className={labelStyle}>Date Performed</label>
                            <input type="date" value={datePerformed} onChange={e => setDatePerformed(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    <div>
                        <label className={labelStyle}>Performed By</label>
                        <input type="text" placeholder="Service Center Name" value={performedBy} onChange={e => setPerformedBy(e.target.value)} className={inputStyle} />
                    </div>
                </div>


                {saveError && (
                    <div className="mx-8 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
                )}

                {/* Footer Buttons */}
                <div className="px-8 py-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Cancel
                    </button>
                    <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                        {saving ? 'Saving...' : isEditing ? 'Update Record' : 'Add Record'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// Vehicle Inspections Tab
function VehicleInspectionsTab({ inspections, onViewInspection, onChangeStatus, onAddInspection }: { inspections: InspectionRecord[]; onViewInspection: (i: InspectionRecord) => void; onChangeStatus: (v: VehicleData) => void; onAddInspection: () => void }) {
    const [searchQuery, setSearchQuery] = useState('');


    const filteredInspections = inspections.filter(i =>
        i.vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.licensePlate.toLowerCase().includes(searchQuery.toLowerCase())
    );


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
                {filteredInspections.map((inspection) => (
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
        </div>
    );
}


// Change Vehicle Status Modal
function ChangeVehicleStatusModal({ vehicle, onClose, onConfirm }: { vehicle: VehicleData; onClose: () => void; onConfirm: (newStatus: string) => void }) {
    const [newStatus, setNewStatus] = useState('');
    const [saving, setSaving] = useState(false);

    async function handleConfirm() {
        if (!newStatus) return;
        setSaving(true);
        const { error } = await supabase.from('car').update({ status: newStatus.toLowerCase() }).eq('car_id', vehicle.id);
        setSaving(false);
        if (error) { console.error('Change status error:', error.message); return; }
        onConfirm(newStatus);
    }


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-[fadeInScale_0.3s_ease-out] border-2 border-gray-900">
                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Change Vehicle Status</h2>
                        <p className="text-lg font-bold text-gray-900 mt-1">#{vehicle.id}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FaTimes className="w-6 h-6 text-gray-500" />
                    </button>
                </div>


                <div className="px-8 pb-8 space-y-6">
                    {/* Vehicle & Current Status */}
                    <div className="grid grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Vehicle</label>
                            <div className="w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900">
                                {vehicle.brand} {vehicle.model.toUpperCase()} - {vehicle.year} - {vehicle.licensePlate}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Current Status</label>
                            <div className="pt-1">
                                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold ${VEHICLE_STATUS_STYLES[vehicle.status]}`}>
                                    {vehicle.status}
                                </span>
                            </div>
                        </div>
                    </div>


                    {/* Select New Status */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Select new status</label>
                        <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        >
                            <option value="">Choose Status</option>
                            <option value="Available">Available</option>
                            <option value="Unavailable">Unavailable</option>
                            <option value="Maintenance">Maintenance</option>
                        </select>
                    </div>
                </div>


                {/* Footer */}
                <div className="px-8 py-6 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleConfirm}
                        disabled={!newStatus || saving}
                        className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Confirm'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// View Inspection Modal
function ViewInspectionModal({ inspection, onClose, onEdit }: { inspection: InspectionRecord; onClose: () => void; onEdit: () => void }) {
    const labelStyle = "block text-sm font-bold text-gray-700 mb-1";
    const valueStyle = "w-full px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 shadow-sm";


    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Passed': return 'bg-green-500 text-white';
            case 'Pending': return 'bg-[#6b4c3b] text-white';
            case 'Failed': return 'bg-red-500 text-white';
            default: return 'bg-gray-500 text-white';
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Inspecting Details</h2>
                        <p className="text-lg font-bold text-gray-900 mt-1">#{inspection.id}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FaTimes className="w-6 h-6 text-gray-500" />
                    </button>
                </div>


                <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                    {/* Vehicle & Inspection Date */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Vehicle</label>
                            <div className={valueStyle}>{inspection.vehicleName} - {inspection.licensePlate}</div>
                        </div>
                        <div>
                            <label className={labelStyle}>Inspection Date</label>
                            <div className={valueStyle}>{inspection.inspectionDate || '\u2014'}</div>
                        </div>
                    </div>


                    {/* Inspected By & Damages */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Inspected by</label>
                            <div className={valueStyle}>{inspection.inspectedBy || '\u2014'}</div>
                        </div>
                        <div>
                            <label className={labelStyle}>Damages</label>
                            <div className={valueStyle}>{inspection.damages}</div>
                        </div>
                    </div>


                    {/* Condition & Status */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Condition</label>
                            <div className={valueStyle}>{inspection.condition}</div>
                        </div>
                        <div>
                            <label className={labelStyle}>Status</label>
                            <div className="pt-1">
                                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-bold ${getStatusStyle(inspection.status)}`}>
                                    {inspection.status}
                                </span>
                            </div>
                        </div>
                    </div>


                    {/* Comments */}
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <div className={valueStyle}>{inspection.comments}</div>
                    </div>


                    {/* Photos */}
                    <div>
                        <h3 className="text-base font-bold text-gray-900 mb-3">Photos</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Before Inspection</p>
                                <div className="w-full h-32 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                                    <FaCamera className="w-8 h-8 text-gray-300" />
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">After Inspection</p>
                                <div className="w-full h-32 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                                    <FaCamera className="w-8 h-8 text-gray-300" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                    <button
                        onClick={onEdit}
                        className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                    >
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
}


// Edit Inspection Modal
function EditInspectionModal({ inspection, onClose, onSave }: { inspection: InspectionRecord; onClose: () => void; onSave: () => void }) {
    const [vehicle] = useState(`${inspection.vehicleName} - ${inspection.licensePlate}`);
    const [inspectionDate, setInspectionDate] = useState(inspection.inspectionDate || '');
    const [inspectedBy, setInspectedBy] = useState(inspection.inspectedBy || '');
    const [damages, setDamages] = useState(inspection.damages || '');
    const [condition, setCondition] = useState(inspection.condition || '');
    const [status, setStatus] = useState(inspection.status || '');
    const [comments, setComments] = useState(inspection.comments || '');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    async function handleSave() {
        setSaveError('');
        if (!status) {
            setSaveError('Please select a Status.');
            return;
        }
        setSaving(true);
        try {
            const { error } = await supabase.from('inspection').update({
                inspected_by: inspectedBy,
                status: status.toLowerCase(),
                damages,
                comments,
            }).eq('inspection_id', inspection.id);
            if (error) { setSaveError(error.message); return; }
            onSave();
        } catch (err: any) {
            setSaveError(err?.message || 'Unexpected error');
        } finally {
            setSaving(false);
        }
    }


    const inputStyle = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all";
    const labelStyle = "block text-sm font-bold text-gray-700 mb-1.5";


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Inspection Details</h2>
                        <p className="text-lg font-bold text-gray-900 mt-1">#{inspection.id}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FaTimes className="w-6 h-6 text-gray-500" />
                    </button>
                </div>


                <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                    {/* Vehicle & Inspection Date */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Vehicle</label>
                            <input type="text" value={vehicle} readOnly className={`${inputStyle} bg-gray-50`} />
                        </div>
                        <div>
                            <label className={labelStyle}>Inspection Date</label>
                            <input type="date" value={inspectionDate} onChange={e => setInspectionDate(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    {/* Inspected By & Damages */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Inspected by</label>
                            <input type="text" value={inspectedBy} onChange={e => setInspectedBy(e.target.value)} className={inputStyle} />
                        </div>
                        <div>
                            <label className={labelStyle}>Damages</label>
                            <input type="text" value={damages} onChange={e => setDamages(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    {/* Condition & Status */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Condition</label>
                            <select value={condition} onChange={e => setCondition(e.target.value)} className={inputStyle}>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelStyle}>Status</label>
                            <select value={status} onChange={e => setStatus(e.target.value)} className={inputStyle}>
                                <option value="Passed">Passed</option>
                                <option value="Pending">Pending</option>
                                <option value="Failed">Failed</option>
                            </select>
                        </div>
                    </div>


                    {/* Comments */}
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <input type="text" value={comments} onChange={e => setComments(e.target.value)} className={inputStyle} />
                    </div>


                    {/* Photos */}
                    <div>
                        <h3 className="text-base font-bold text-gray-900 mb-3">Photos</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Before Inspection</p>
                                <div className="w-full h-28 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                                    <p className="text-xs text-gray-500">Drop your files here or <span className="text-red-500 font-semibold">browse</span></p>
                                    <p className="text-xs text-gray-400 mt-1">Maximum size: 50MB</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">After Inspection</p>
                                <div className="w-full h-28 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                                    <p className="text-xs text-gray-500">Drop your files here or <span className="text-red-500 font-semibold">browse</span></p>
                                    <p className="text-xs text-gray-400 mt-1">Maximum size: 50MB</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {saveError && (
                    <div className="mx-8 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
                )}

                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                    >
                        Close
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// Add New Inspection Modal
function AddInspectionModal({ vehicles, onClose, onReject, onApprove }: { vehicles: VehicleData[]; onClose: () => void; onReject: () => void; onApprove: () => void }) {
    const [carId, setCarId] = useState('');
    const [inspectionDate, setInspectionDate] = useState('');
    const [inspectedBy, setInspectedBy] = useState('');
    const [damages, setDamages] = useState('');
    const [condition, setCondition] = useState('');
    const [status, setStatus] = useState('');
    const [comments, setComments] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');

    async function handleApprove() {
        setSaveError('');
        if (!carId || !status) {
            setSaveError('Please select a Vehicle and Status.');
            return;
        }
        setSaving(true);
        try {
            const { error } = await supabase.from('inspection').insert({
                car_id: carId,
                inspected_by: inspectedBy,
                status: (status || 'pending').toLowerCase(),
                damages,
                comments,
            });
            if (error) { setSaveError(error.message); return; }
            onApprove();
        } catch (err: any) {
            setSaveError(err?.message || 'Unexpected error');
        } finally {
            setSaving(false);
        }
    }


    const inputStyle = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all";
    const labelStyle = "block text-sm font-bold text-gray-700 mb-1.5";


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between border-b border-gray-100">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">Inspecton Details</h2>
                        <p className="text-lg font-bold text-gray-900 mt-1">#INSP-New</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                        <FaTimes className="w-6 h-6 text-gray-500" />
                    </button>
                </div>


                <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                    {/* Vehicle & Inspection Date */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Vehicle</label>
                            <select value={carId} onChange={e => setCarId(e.target.value)} className={inputStyle}>
                                <option value="">Select vehicle</option>
                                {vehicles.map(v => (
                                    <option key={v.id} value={v.id}>{v.brand} {v.model} - {v.licensePlate}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelStyle}>Inspection Date</label>
                            <input type="date" value={inspectionDate} onChange={e => setInspectionDate(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    {/* Inspected By & Damages */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Inspected by</label>
                            <input type="text" placeholder="Kenneth Cantillas" value={inspectedBy} onChange={e => setInspectedBy(e.target.value)} className={inputStyle} />
                        </div>
                        <div>
                            <label className={labelStyle}>Damages</label>
                            <input type="text" placeholder="List any damages or issues" value={damages} onChange={e => setDamages(e.target.value)} className={inputStyle} />
                        </div>
                    </div>


                    {/* Condition & Status */}
                    <div className="grid grid-cols-2 gap-5">
                        <div>
                            <label className={labelStyle}>Condition</label>
                            <select value={condition} onChange={e => setCondition(e.target.value)} className={inputStyle}>
                                <option value="">Choose vehicle condition</option>
                                <option value="Good">Good</option>
                                <option value="Fair">Fair</option>
                                <option value="Poor">Poor</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelStyle}>Status</label>
                            <select value={status} onChange={e => setStatus(e.target.value)} className={inputStyle}>
                                <option value="">Choose status</option>
                                <option value="Passed">Passed</option>
                                <option value="Pending">Pending</option>
                                <option value="Failed">Failed</option>
                            </select>
                        </div>
                    </div>


                    {/* Comments */}
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <input type="text" placeholder="Add inspection notes or remarks" value={comments} onChange={e => setComments(e.target.value)} className={inputStyle} />
                    </div>


                    {/* Photos */}
                    <div>
                        <h3 className="text-base font-bold text-gray-900 mb-3">Photos</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Before Inspection</p>
                                <div className="w-full h-28 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                                    <p className="text-xs text-gray-500">Drop your files here or <span className="text-red-500 font-semibold">browse</span></p>
                                    <p className="text-xs text-gray-400 mt-1">Maximum size: 50MB</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">After Inspection</p>
                                <div className="w-full h-28 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                                    <p className="text-xs text-gray-500">Drop your files here or <span className="text-red-500 font-semibold">browse</span></p>
                                    <p className="text-xs text-gray-400 mt-1">Maximum size: 50MB</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                {saveError && (
                    <div className="mx-8 mb-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{saveError}</div>
                )}

                {/* Footer */}
                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button
                        onClick={onReject}
                        className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                    >
                        Reject
                    </button>
                    <button
                        onClick={handleApprove}
                        disabled={saving || !carId}
                        className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Approve'}
                    </button>
                </div>
            </div>
        </div>
    );
}
