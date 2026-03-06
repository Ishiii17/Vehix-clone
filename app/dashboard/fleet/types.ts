// Fleet Management Types & Constants

// Vehicle shape
export type VehicleData = {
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
};

export type InspectionRecord = {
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

export type MaintenanceRecord = {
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

export type ModalState = {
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

export type ModalAction =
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

export const initialModalState: ModalState = {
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

export function modalReducer(state: ModalState, action: ModalAction): ModalState {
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

export const VEHICLE_STATUS_STYLES: Record<string, string> = {
    Available: 'bg-green-100 text-green-700 border-green-200',
    Unavailable: 'bg-red-100 text-red-700 border-red-200',
    Maintenance: 'bg-orange-100 text-orange-700 border-orange-200',
};

export const VEHICLE_ACTION_STYLES: Record<string, string> = {
    Available: 'bg-green-100 text-green-600 hover:bg-green-200',
    Unavailable: 'bg-red-100 text-red-600 hover:bg-red-200',
    Maintenance: 'bg-green-100 text-green-600 hover:bg-green-200',
};
