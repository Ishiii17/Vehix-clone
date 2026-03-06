'use client';

import { useState, useEffect } from 'react';
import { FaTimes, FaCamera, FaCheckCircle, FaEye } from 'react-icons/fa';
import { supabase } from '../../../lib/supabase';
import { VehicleData, InspectionRecord, MaintenanceRecord, VEHICLE_STATUS_STYLES } from '../types';


// ─── View Maintenance Modal ─────────────────────────────────

export function ViewMaintenanceModal({ record, onClose, onEdit }: { record: MaintenanceRecord; onClose: () => void; onEdit: () => void }) {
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
                    <div>
                        <label className={labelStyle}>Vehicle</label>
                        <div className={valueStyle}>{record.vehicleName} - {record.licensePlate}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Service Type</label>
                        <div className={valueStyle}>{record.type}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Date Performed</label>
                        <div className={valueStyle}>{record.datePerformed}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Scheduled Date</label>
                        <div className={valueStyle}>{record.scheduledDate}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Cost</label>
                        <div className={valueStyle}>{record.cost.replace('₱ ', '')}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Status</label>
                        <div className="flex items-center">
                            <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold ${badgeClass}`}>
                                {record.status}
                            </span>
                        </div>
                    </div>
                    <div className="md:col-span-1">
                        <label className={labelStyle}>Description</label>
                        <div className={`${valueStyle} h-auto min-h-[42px]`}>{record.description}</div>
                    </div>
                    <div>
                        <label className={labelStyle}>Performed by</label>
                        <div className={valueStyle}>{record.performedBy}</div>
                    </div>
                </div>

                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Close
                    </button>
                    <button onClick={onEdit} className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
}


// ─── View Vehicle Modal ─────────────────────────────────────

export function ViewVehicleModal({ vehicle, onClose, onEdit }: { vehicle: VehicleData; onClose: () => void; onEdit: () => void }) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60" onClick={onClose}></div>
            <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-[fadeInScale_0.3s_ease-out]">
                <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Vehicle Information | #{vehicle.id}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>

                <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                    <div className="flex gap-4 items-start">
                        <div className="w-32 h-24 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                            <div className="w-full h-full flex items-center justify-center bg-gray-50">
                                <FaCamera className="w-8 h-8 text-gray-300" />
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


// ─── Add / Edit Vehicle Modal ───────────────────────────────

export function AddVehicleModal({ vehicle, onClose, onSuccess }: { vehicle?: VehicleData | null; onClose: () => void; onSuccess: () => void }) {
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
        } catch (err: unknown) {
            setSaveError(err instanceof Error ? err.message : 'Unexpected error');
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
                <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">{isEditing ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
                    <button onClick={onClose} className="p-2 bg-gray-100 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
                    <div className="md:col-span-4">
                        <div className="w-full aspect-[4/3] bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100 hover:border-gray-400 transition-all group">
                            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                                <FaCamera className="w-6 h-6 text-gray-400" />
                            </div>
                            <p className="text-sm font-semibold text-gray-900">Upload car photo</p>
                            <p className="text-xs text-gray-500 mt-1">Maximum size: 50MB</p>
                        </div>
                    </div>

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


// ─── Success Modal ──────────────────────────────────────────

export function SuccessModal({ message, onClose }: { message: string; onClose: () => void }) {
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
                <button onClick={onClose} className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors">
                    Done
                </button>
            </div>
        </div>
    );
}


// ─── Add / Edit Maintenance Modal ───────────────────────────

export function AddMaintenanceModal({ preselectedVehicleId, existingRecord, vehicles, onClose, onSuccess }: { preselectedVehicleId?: string; existingRecord?: MaintenanceRecord | null; vehicles: VehicleData[]; onClose: () => void; onSuccess: () => void }) {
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
        } catch (err: unknown) {
            setSaveError(err instanceof Error ? err.message : 'Unexpected error');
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
                        <textarea rows={3} placeholder="Describe the maintenance..." value={description} onChange={e => setDescription(e.target.value)} className={inputStyle} />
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


// ─── Change Vehicle Status Modal ────────────────────────────

export function ChangeVehicleStatusModal({ vehicle, onClose, onConfirm }: { vehicle: VehicleData; onClose: () => void; onConfirm: (newStatus: string) => void }) {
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

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Select new status</label>
                        <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all">
                            <option value="">Choose Status</option>
                            <option value="Available">Available</option>
                            <option value="Unavailable">Unavailable</option>
                            <option value="Maintenance">Maintenance</option>
                        </select>
                    </div>
                </div>

                <div className="px-8 py-6 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Cancel
                    </button>
                    <button onClick={handleConfirm} disabled={!newStatus || saving} className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                        {saving ? 'Saving...' : 'Confirm'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// ─── View Inspection Modal ──────────────────────────────────

export function ViewInspectionModal({ inspection, onClose, onEdit }: { inspection: InspectionRecord; onClose: () => void; onEdit: () => void }) {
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
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <div className={valueStyle}>{inspection.comments}</div>
                    </div>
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

                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Close
                    </button>
                    <button onClick={onEdit} className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
}


// ─── Edit Inspection Modal ──────────────────────────────────

export function EditInspectionModal({ inspection, onClose, onSave }: { inspection: InspectionRecord; onClose: () => void; onSave: () => void }) {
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
        } catch (err: unknown) {
            setSaveError(err instanceof Error ? err.message : 'Unexpected error');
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
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <input type="text" value={comments} onChange={e => setComments(e.target.value)} className={inputStyle} />
                    </div>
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

                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onClose} className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Close
                    </button>
                    <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
}


// ─── Add New Inspection Modal ───────────────────────────────

export function AddInspectionModal({ vehicles, onClose, onReject, onApprove }: { vehicles: VehicleData[]; onClose: () => void; onReject: () => void; onApprove: () => void }) {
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
        } catch (err: unknown) {
            setSaveError(err instanceof Error ? err.message : 'Unexpected error');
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
                    <div>
                        <label className={labelStyle}>Comments</label>
                        <input type="text" placeholder="Add inspection notes or remarks" value={comments} onChange={e => setComments(e.target.value)} className={inputStyle} />
                    </div>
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

                <div className="px-8 py-6 bg-white border-t border-gray-100 flex justify-end gap-3">
                    <button onClick={onReject} className="px-6 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                        Reject
                    </button>
                    <button onClick={handleApprove} disabled={saving || !carId} className="px-6 py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50">
                        {saving ? 'Saving...' : 'Approve'}
                    </button>
                </div>
            </div>
        </div>
    );
}
