'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { FaClipboardList, FaUsers, FaCar, FaCog, FaGasPump, FaTimes, FaCheckCircle, FaCalendarAlt, FaClock, FaUpload, FaPlus } from 'react-icons/fa';

// Car data for browsing
const CARS = [
    { id: 1, name: 'Toyota Avanza', year: 2025, type: 'MPV', seats: 7, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 2500, carWashFee: 350 },
    { id: 2, name: 'Toyota Vios', year: 2025, type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, carWashFee: 270 },
    { id: 3, name: 'Toyota Vios', year: 2025, type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, carWashFee: 270 },
    { id: 4, name: 'Toyota Wigo', year: 2018, type: 'Hatchback', seats: 5, transmission: 'Manual', fuel: 'Gasoline', dailyRate: 1200, carWashFee: 200 },
    { id: 5, name: 'Toyota Wigo', year: 2025, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1200, carWashFee: 200 },
    { id: 6, name: 'Mitsubishi Mirage', year: 2022, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, carWashFee: 270 },
    { id: 7, name: 'Toyota Wigo', year: 2025, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1200, carWashFee: 200 },
    { id: 8, name: 'Toyota Wigo', year: 2018, type: 'Hatchback', seats: 5, transmission: 'Manual', fuel: 'Gasoline', dailyRate: 1000, carWashFee: 200 },
];

type Car = typeof CARS[number];

interface VehicleBooking {
    car: Car;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    dropOffLocation: string;
    deliveryOrPickup: string;
    purposeOfTravel: string;
}

export default function CustomerBookingsPage() {
    // Pre-selected vehicles with individual booking details
    const [vehicleBookings, setVehicleBookings] = useState<VehicleBooking[]>([
        { car: CARS[0], startDate: '2025-08-20', endDate: '2025-08-24', startTime: '12:30', endTime: '12:30', dropOffLocation: 'Ayala Cebu Center', deliveryOrPickup: 'Delivery', purposeOfTravel: 'Cebu exploration' },
        { car: CARS[1], startDate: '2025-08-26', endDate: '2025-08-29', startTime: '09:00', endTime: '17:00', dropOffLocation: 'SM City Cebu', deliveryOrPickup: 'Pickup', purposeOfTravel: 'Business trip' },
        { car: CARS[2], startDate: '2025-08-20', endDate: '2025-08-24', startTime: '12:30', endTime: '12:30', dropOffLocation: 'IT Park Cebu', deliveryOrPickup: 'Delivery', purposeOfTravel: 'Weekend getaway' },
    ]);

    // Details modal
    const [detailsCar, setDetailsCar] = useState<Car | null>(null);

    // Renter Info
    const [fullName, setFullName] = useState('Juan Dela Cruz');
    const [email, setEmail] = useState('delaCruz@gmail.com');
    const [phone, setPhone] = useState('09123456789');
    const [facebookLink, setFacebookLink] = useState('facebook.link');

    // Voucher
    const [voucherCode, setVoucherCode] = useState('');
    const [appliedVoucher, setAppliedVoucher] = useState('');

    // Success state
    const [showSuccess, setShowSuccess] = useState(false);

    // Calculate rental days for a specific booking
    const getRentalDays = (startDate: string, endDate: string) => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    };

    // Calculate costs
    const costBreakdown = useMemo(() => {
        const items: { label: string; amount: number }[] = [];

        vehicleBookings.forEach((vb) => {
            const days = getRentalDays(vb.startDate, vb.endDate);
            const rate = vb.car.dailyRate * days;
            items.push({
                label: `${vb.car.name.split(' ').pop()} Rate per Day (₱${vb.car.dailyRate.toLocaleString()} x ${days} days)`,
                amount: rate,
            });
            items.push({
                label: 'Car Wash Fee',
                amount: vb.car.carWashFee,
            });
        });

        const subtotal = items.reduce((acc, item) => acc + item.amount, 0);
        const voucherDiscount = appliedVoucher ? Math.round(subtotal * 0.1) : 0;
        const totalCost = subtotal - voucherDiscount;
        const reservationFee = Math.round(totalCost * 0.5);
        const balanceDue = totalCost - reservationFee;

        return { items, voucherDiscount, totalCost, reservationFee, balanceDue };
    }, [vehicleBookings, appliedVoucher]);

    const removeVehicle = (carId: number) => {
        setVehicleBookings(prev => prev.filter(vb => vb.car.id !== carId));
    };

    const updateBookingField = (index: number, field: keyof VehicleBooking, value: string) => {
        setVehicleBookings(prev => prev.map((vb, i) => i === index ? { ...vb, [field]: value } : vb));
    };

    const applyVoucher = () => {
        if (voucherCode.trim()) {
            setAppliedVoucher(voucherCode.trim());
        }
    };

    const formatDate = (dateStr: string) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="flex gap-6" style={{ alignItems: 'flex-start' }}>
            {/* Left - Main Booking Form */}
            <div className="flex-1 min-w-0 space-y-8">

                {/* Booking Form Header + Browse Vehicle */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <div className="flex items-center gap-3 mb-1">
                        <FaClipboardList className="w-6 h-6 text-red-800" />
                        <h2 className="text-2xl font-bold text-gray-900">Booking Form</h2>
                    </div>
                    <p className="text-sm text-gray-500 ml-9">Please submit your details below.</p>

                    {/* Browse Vehicle - Shows selected cars + Add More box */}
                    <h3 className="text-lg font-bold text-gray-900 mt-6 mb-4">Browse Vehicle</h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {/* Selected car cards */}
                        {vehicleBookings.map((vb) => (
                            <div key={vb.car.id} className="rounded-xl border border-gray-200 overflow-hidden transition-all relative hover:shadow-md">
                                {/* X button to remove */}
                                <button
                                    onClick={() => removeVehicle(vb.car.id)}
                                    className="absolute top-2 right-2 z-10 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                                >
                                    <FaTimes className="w-3 h-3" />
                                </button>

                                {/* Image Placeholder */}
                                <div className="h-36 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                    <svg className="w-16 h-16 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                                    </svg>
                                </div>

                                {/* Card Content */}
                                <div className="p-3">
                                    <h4 className="text-sm font-bold text-gray-900 mb-1.5">{vb.car.name} {vb.car.year}</h4>
                                    <div className="grid grid-cols-2 gap-y-1 gap-x-2 mb-2 text-xs text-gray-700">
                                        <div className="flex items-center gap-1">
                                            <FaUsers className="w-2.5 h-2.5 text-red-700" />
                                            <span>{vb.car.seats} seater</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaCar className="w-2.5 h-2.5 text-red-700" />
                                            <span>{vb.car.type}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaCog className="w-2.5 h-2.5 text-red-700" />
                                            <span>{vb.car.transmission}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <FaGasPump className="w-2.5 h-2.5 text-red-700" />
                                            <span>{vb.car.fuel}</span>
                                        </div>
                                    </div>
                                    <p className="text-xs mb-3">
                                        <FaClock className="inline w-2.5 h-2.5 text-red-700 mr-1" />
                                        <span className="text-gray-700">1 day </span>
                                        <span className="font-bold text-gray-900">₱{vb.car.dailyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                    </p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <button className="px-2 py-1.5 text-xs font-bold rounded-lg bg-blue-600 text-white">
                                            Selected
                                        </button>
                                        <button
                                            onClick={() => setDetailsCar(vb.car)}
                                            className="px-2 py-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            Details
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Add More Vehicle box */}
                        <Link
                            href="/customer/browse-cars"
                            className="rounded-xl border-2 border-dashed border-gray-300 hover:border-red-400 transition-all flex flex-col items-center justify-center min-h-[280px] cursor-pointer group"
                        >
                            <div className="w-14 h-14 bg-gray-100 group-hover:bg-red-50 rounded-full flex items-center justify-center mb-3 transition-colors">
                                <FaPlus className="w-6 h-6 text-gray-400 group-hover:text-red-600 transition-colors" />
                            </div>
                            <p className="text-sm font-semibold text-gray-500 group-hover:text-red-700 transition-colors">Add More Vehicles</p>
                            <p className="text-xs text-gray-400 mt-1">Browse available cars</p>
                        </Link>
                    </div>
                </div>

                {/* Renter Information */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Renter Information</h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Driver&apos;s Full Name</label>
                            <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
                            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number</label>
                            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Facebook Link</label>
                            <input type="text" value={facebookLink} onChange={(e) => setFacebookLink(e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                        </div>
                    </div>

                    {/* Required Documents */}
                    <h4 className="text-xl font-bold text-red-700 mt-6 mb-3">Required Documents</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {['Government-issued ID', "Driver's License", 'Car Rental Agreement'].map((doc) => (
                            <div key={doc} className="flex flex-col">
                                <div className="h-10 flex items-end mb-1.5">
                                    <p className="text-base font-bold text-gray-700">{doc}</p>
                                    {doc === 'Car Rental Agreement' && (
                                        <p className="text-base text-blue-600 underline cursor-pointer ml-2">View Contract</p>
                                    )}
                                </div>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-red-400 transition-colors cursor-pointer flex-1 flex flex-col items-center justify-center">
                                    <FaUpload className="w-8 h-8 text-gray-300 mb-2" />
                                    <p className="text-base text-gray-500">Drop your files here or <span className="text-blue-600 font-semibold underline">browse</span></p>
                                    <p className="text-base text-gray-400 mt-1">Maximum size: 50MB</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Per-Vehicle Booking Details */}
                {vehicleBookings.map((vb, index) => (
                    <div key={vb.car.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Booking Details — {vb.car.name} {vb.car.year}</h3>
                        <p className="text-sm text-gray-500 mb-6">Vehicle {index + 1} of {vehicleBookings.length}</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Date</label>
                                <input type="date" value={vb.startDate} onChange={(e) => updateBookingField(index, 'startDate', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Return Date</label>
                                <input type="date" value={vb.endDate} onChange={(e) => updateBookingField(index, 'endDate', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Start Time</label>
                                <input type="time" value={vb.startTime} onChange={(e) => updateBookingField(index, 'startTime', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Return Time</label>
                                <input type="time" value={vb.endTime} onChange={(e) => updateBookingField(index, 'endTime', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Drop-off Location</label>
                                <input type="text" value={vb.dropOffLocation} onChange={(e) => updateBookingField(index, 'dropOffLocation', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Delivery or Pickup</label>
                                <select value={vb.deliveryOrPickup} onChange={(e) => updateBookingField(index, 'deliveryOrPickup', e.target.value)} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none appearance-none">
                                    <option>Delivery</option>
                                    <option>Pickup</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-5">
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Purpose of Travel</label>
                            <textarea value={vb.purposeOfTravel} onChange={(e) => updateBookingField(index, 'purposeOfTravel', e.target.value)} rows={3} className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none" />
                        </div>
                    </div>
                ))}
            </div>

            {/* Right - Booking Summary Sidebar */}
            <div className="w-96 shrink-0 sticky top-0">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-5">Booking Summary</h3>

                    {/* Selected Vehicles */}
                    {vehicleBookings.length > 0 ? (
                        <div className="mb-5 pb-5" style={{ borderBottom: '2px solid #374151' }}>
                            <p className="text-base font-bold text-gray-800 mb-3">Vehicle ({vehicleBookings.length})</p>
                            {vehicleBookings.map((vb, index) => {
                                const days = getRentalDays(vb.startDate, vb.endDate);
                                return (
                                    <div key={vb.car.id} className="mb-4">
                                        <p className="text-base font-semibold text-gray-900">{index + 1}. {vb.car.name}</p>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-1">
                                            <FaCalendarAlt className="w-3 h-3 text-red-700" />
                                            <span>Rental Period: {formatDate(vb.startDate)} - {formatDate(vb.endDate)}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-0.5">
                                            <FaClock className="w-3 h-3 text-gray-500" />
                                            <span>Rental Duration: {days} Day{days !== 1 ? 's' : ''}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-base text-gray-400 mb-5">No vehicles selected</p>
                    )}

                    {/* Voucher */}
                    <div className="flex gap-2 mb-5 pb-5" style={{ borderBottom: '2px solid #374151' }}>
                        <input
                            type="text"
                            value={voucherCode}
                            onChange={(e) => setVoucherCode(e.target.value)}
                            placeholder="Enter voucher code"
                            className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                        />
                        <button
                            onClick={applyVoucher}
                            className="px-5 py-2.5 bg-red-800 text-white text-sm font-bold rounded-lg hover:bg-red-900 transition-colors"
                        >
                            Apply
                        </button>
                    </div>

                    {/* Cost Breakdown */}
                    {vehicleBookings.length > 0 && (
                        <div className="space-y-3">
                            {costBreakdown.items.map((item, i) => (
                                <div key={i} className="flex justify-between items-start">
                                    <span className="text-sm text-gray-700">{item.label}:</span>
                                    <span className="font-semibold text-gray-900 text-sm whitespace-nowrap ml-2">₱{item.amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}

                            {appliedVoucher && (
                                <div className="flex justify-between items-start text-green-700">
                                    <span className="text-sm">Voucher Discount:</span>
                                    <span className="font-semibold text-sm whitespace-nowrap ml-2">- ₱{costBreakdown.voucherDiscount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                </div>
                            )}

                            <div className="flex justify-between items-center pt-4 mt-3" style={{ borderTop: '2px solid #374151' }}>
                                <span className="text-base font-bold text-gray-900">Total Cost:</span>
                                <span className="text-base font-bold text-gray-900">₱{costBreakdown.totalCost.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>

                            <div className="flex justify-between items-start">
                                <span className="text-sm text-gray-700">Reservation Fee (50%):</span>
                                <span className="font-semibold text-sm text-gray-900 whitespace-nowrap ml-2">- ₱{costBreakdown.reservationFee.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>

                            <div className="flex justify-between items-center pt-4 mt-3" style={{ borderTop: '2px solid #374151' }}>
                                <span className="text-base font-bold text-gray-900">Balance Due on Pickup:</span>
                                <span className="text-base font-bold text-gray-900">₱{costBreakdown.balanceDue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    )}

                    {/* Note */}
                    <div className="mt-5 p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-sm font-bold text-gray-800 mb-1">Note:</p>
                        <p className="text-sm text-gray-700">You only need to pay the reservation fee to secure the vehicle for your selected dates. The remaining balance will be collected on-site upon pickup.</p>
                        <p className="text-sm font-bold text-gray-800 mt-2">Please note that the reservation fee is non-refundable.</p>
                    </div>

                    {/* Payment Method Placeholders */}
                    <div className="mt-5">
                        <div className="flex gap-2 justify-center">
                            <div className="px-5 py-2.5 bg-red-700 text-white text-sm font-bold rounded-lg flex items-center gap-1.5 cursor-pointer hover:bg-red-800 transition-colors">
                                <span>Pay with</span>
                                <span className="bg-white/20 rounded px-1.5 py-0.5 text-xs">BPI</span>
                            </div>
                            <div className="px-5 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg flex items-center gap-1.5 cursor-pointer hover:bg-blue-700 transition-colors">
                                <span>Pay with</span>
                                <span className="bg-white/20 rounded px-1.5 py-0.5 text-xs">GCash</span>
                            </div>
                            <div className="px-5 py-2.5 bg-yellow-500 text-white text-sm font-bold rounded-lg flex items-center gap-1.5 cursor-pointer hover:bg-yellow-600 transition-colors">
                                <span>Pay with</span>
                                <span className="bg-white/20 rounded px-1.5 py-0.5 text-xs">EW</span>
                            </div>
                        </div>
                    </div>

                    {/* Upload Proof of Payment */}
                    <div className="mt-5">
                        <p className="text-sm font-semibold text-gray-700 text-center mb-2">Upload Proof of Payment</p>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 text-center hover:border-red-400 transition-colors cursor-pointer">
                            <FaUpload className="w-5 h-5 text-gray-300 mx-auto mb-2" />
                            <p className="text-sm text-gray-500">Drop your files here or <span className="text-blue-600 font-semibold underline">browse</span></p>
                            <p className="text-xs text-gray-400 mt-1">Maximum size: 50MB</p>
                        </div>
                    </div>

                    {/* Book Now Button */}
                    <button
                        onClick={() => setShowSuccess(true)}
                        className="w-full mt-5 px-4 py-3.5 bg-red-800 text-white text-base font-bold rounded-xl hover:bg-red-900 transition-colors"
                    >
                        Book Now
                    </button>
                </div>
            </div>

            {/* Details Modal */}
            {detailsCar && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setDetailsCar(null)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-[fadeInScale_0.3s_ease-out]">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                            <h2 className="text-xl font-bold text-gray-900">Vehicle Details</h2>
                            <button onClick={() => setDetailsCar(null)} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                                <FaTimes className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="h-52 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                            <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                            </svg>
                        </div>
                        <div className="px-6 py-5 space-y-5">
                            <div className="flex justify-between items-start">
                                <h3 className="text-2xl font-bold text-gray-900">{detailsCar.name} {detailsCar.year}</h3>
                                <div className="text-right">
                                    <div className="text-xl font-bold text-red-700">₱{detailsCar.dailyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</div>
                                    <div className="text-xs text-gray-500">per day</div>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 mb-2">Vehicle Information</h3>
                                <div className="border-t border-gray-200">
                                    {[
                                        ['Type', detailsCar.type],
                                        ['Seating Capacity', `${detailsCar.seats} seater`],
                                        ['Transmission', detailsCar.transmission],
                                        ['Fuel Type', detailsCar.fuel],
                                    ].map(([label, value]) => (
                                        <div key={label} className="flex justify-between py-2 border-b border-gray-100">
                                            <span className="text-sm text-gray-600">{label}</span>
                                            <span className="text-sm font-medium text-gray-900">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-center gap-3 px-6 py-4 border-t border-gray-200">
                            <button onClick={() => setDetailsCar(null)} className="px-6 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition-colors">Close</button>
                            <button onClick={() => { removeVehicle(detailsCar.id); setDetailsCar(null); }} className="px-6 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition-colors">
                                Remove Vehicle
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Modal */}
            {showSuccess && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/30" onClick={() => setShowSuccess(false)}></div>
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center animate-[fadeInScale_0.3s_ease-out]">
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaCheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">Booking Submitted</h3>
                        <p className="text-sm text-gray-500 mb-5">Your booking request has been submitted successfully. We will review your details and get back to you shortly.</p>
                        <button onClick={() => setShowSuccess(false)} className="px-6 py-2.5 bg-gray-900 text-white text-sm font-semibold rounded-lg hover:bg-gray-800 transition-colors">
                            Done
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
