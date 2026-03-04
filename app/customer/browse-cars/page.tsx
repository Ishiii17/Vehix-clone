'use client';

import { useState, useMemo } from 'react';
import { FaFilter, FaUsers, FaCar, FaCog, FaGasPump, FaCheckCircle, FaTimes, FaCalendarAlt, FaMapMarkerAlt } from 'react-icons/fa';

// Car data matching fleet vehicles
const CARS = [
    { id: 1, name: 'Toyota Avanza', year: 2025, type: 'MPV', seats: 7, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 2500, status: 'Available' },
    { id: 2, name: 'Toyota Vios', year: 2025, type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, status: 'Available' },
    { id: 3, name: 'Toyota Vios', year: 2025, type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, status: 'Available' },
    { id: 4, name: 'Toyota Wigo', year: 2018, type: 'Hatchback', seats: 5, transmission: 'Manual', fuel: 'Gasoline', dailyRate: 1200, status: 'Available' },
    { id: 5, name: 'Toyota Wigo', year: 2025, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1200, status: 'Available' },
    { id: 6, name: 'Mitsubishi Mirage', year: 2022, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, status: 'Available' },
    { id: 7, name: 'Toyota Vios', year: 2025, type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1500, status: 'Available' },
    { id: 8, name: 'Toyota Wigo', year: 2018, type: 'Hatchback', seats: 5, transmission: 'Manual', fuel: 'Gasoline', dailyRate: 1200, status: 'Available' },
    { id: 9, name: 'Toyota Wigo', year: 2025, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1200, status: 'Available' },
    { id: 10, name: 'Toyota Wigo', year: 2022, type: 'Hatchback', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', dailyRate: 1200, status: 'Available' },
];

type Car = typeof CARS[number];

export default function CarsPage() {
    // Filter states
    const [carType, setCarType] = useState('All');
    const [capacity, setCapacity] = useState('All');
    const [transmission, setTransmission] = useState('All');
    const [fuelType, setFuelType] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Modal states
    const [detailsCar, setDetailsCar] = useState<Car | null>(null);
    const [bookCar, setBookCar] = useState<Car | null>(null);
    const [successMessage, setSuccessMessage] = useState('');

    // Filtered cars
    const filteredCars = useMemo(() => {
        return CARS.filter((car) => {
            if (carType !== 'All' && car.type !== carType) return false;
            if (capacity !== 'All') {
                const seatNum = parseInt(capacity);
                if (car.seats !== seatNum) return false;
            }
            if (transmission !== 'All' && car.transmission !== transmission) return false;
            if (fuelType !== 'All' && car.fuel !== fuelType) return false;
            return true;
        });
    }, [carType, capacity, transmission, fuelType]);

    const clearFilters = () => {
        setCarType('All');
        setCapacity('All');
        setTransmission('All');
        setFuelType('All');
        setStartDate('');
        setEndDate('');
    };

    const hasActiveFilters = carType !== 'All' || capacity !== 'All' || transmission !== 'All' || fuelType !== 'All';

    return (
        <div className="space-y-6">
            {/* Filter Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm px-5 py-4">
                <div className="flex flex-wrap items-center gap-3">
                    {/* All Cars Button */}
                    <button
                        onClick={clearFilters}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border ${!hasActiveFilters
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        <FaFilter className="w-3.5 h-3.5" />
                        All Cars
                    </button>

                    {/* Car Type Dropdown */}
                    <div className="relative">
                        <select
                            value={carType}
                            onChange={(e) => setCarType(e.target.value)}
                            className="appearance-none pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all cursor-pointer"
                        >
                            <option value="All">Car Type</option>
                            <option value="Sedan">Sedan</option>
                            <option value="SUV">SUV</option>
                            <option value="Hatchback">Hatchback</option>
                            <option value="MPV">MPV</option>
                            <option value="Van">Van</option>
                        </select>
                        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>

                    {/* Capacity Dropdown */}
                    <div className="relative">
                        <select
                            value={capacity}
                            onChange={(e) => setCapacity(e.target.value)}
                            className="appearance-none pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all cursor-pointer"
                        >
                            <option value="All">Capacity</option>
                            <option value="5">5 seater</option>
                            <option value="7">7 seater</option>
                        </select>
                        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>

                    {/* Transmission Dropdown */}
                    <div className="relative">
                        <select
                            value={transmission}
                            onChange={(e) => setTransmission(e.target.value)}
                            className="appearance-none pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all cursor-pointer"
                        >
                            <option value="All">Transmission</option>
                            <option value="Automatic">Automatic</option>
                            <option value="Manual">Manual</option>
                        </select>
                        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>

                    {/* Fuel Type Dropdown */}
                    <div className="relative">
                        <select
                            value={fuelType}
                            onChange={(e) => setFuelType(e.target.value)}
                            className="appearance-none pl-4 pr-8 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all cursor-pointer"
                        >
                            <option value="All">Fuel Type</option>
                            <option value="Gasoline">Gasoline</option>
                            <option value="Diesel">Diesel</option>
                        </select>
                        <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>

                    {/* Date Pickers */}
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                                placeholder="Start Date"
                            />
                        </div>
                        <div className="relative">
                            <FaCalendarAlt className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400 transition-all"
                                placeholder="End Date"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <p className="text-sm font-bold text-gray-900">{filteredCars.length} Results</p>

            {/* Car Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredCars.map((car) => (
                    <div key={car.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                        {/* Image Area */}
                        <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                            <svg className="w-20 h-20 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                            </svg>
                        </div>

                        {/* Content */}
                        <div className="p-4">
                            {/* Name */}
                            <h3 className="text-base font-bold text-gray-900 mb-2">{car.name} {car.year}</h3>

                            {/* Specs 2x2 Grid */}
                            <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mb-3 text-xs text-gray-700">
                                <div className="flex items-center gap-1.5">
                                    <FaUsers className="w-3 h-3 text-red-700" />
                                    <span>{car.seats} seater</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FaCar className="w-3 h-3 text-red-700" />
                                    <span>{car.type}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FaCog className="w-3 h-3 text-red-700" />
                                    <span>{car.transmission}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <FaGasPump className="w-3 h-3 text-red-700" />
                                    <span>{car.fuel}</span>
                                </div>
                            </div>

                            {/* Price */}
                            <p className="text-sm mb-4">
                                <span className="text-red-700 font-bold">₱{car.dailyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                <span className="text-gray-500 ml-1">/ day</span>
                            </p>

                            {/* Buttons */}
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => setBookCar(car)}
                                    className="px-3 py-2 bg-red-800 text-white text-xs font-bold rounded-lg hover:bg-red-900 transition-colors"
                                >
                                    Book Now
                                </button>
                                <button
                                    onClick={() => setDetailsCar(car)}
                                    className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Details
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredCars.length === 0 && (
                <div className="text-center py-16">
                    <FaCar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-500 mb-2">No cars found</h3>
                    <p className="text-gray-400">Try adjusting your filters to see more options.</p>
                </div>
            )}

            {/* Details Modal */}
            {detailsCar && (
                <CarDetailsModal
                    car={detailsCar}
                    onClose={() => setDetailsCar(null)}
                    onBookNow={() => { setDetailsCar(null); setBookCar(detailsCar); }}
                />
            )}

            {/* Book Now Modal */}
            {bookCar && (
                <BookNowModal
                    car={bookCar}
                    onClose={() => setBookCar(null)}
                    onSuccess={() => {
                        const name = bookCar.name;
                        setBookCar(null);
                        setSuccessMessage(`Booking request for ${name} has been submitted successfully!`);
                    }}
                />
            )}

            {/* Success Modal */}
            {successMessage && (
                <SuccessModal
                    message={successMessage}
                    onClose={() => setSuccessMessage('')}
                />
            )}
        </div>
    );
}


/* ───────────────────────────── Car Details Modal ───────────────────────────── */
function CarDetailsModal({ car, onClose, onBookNow }: {
    car: Car;
    onClose: () => void;
    onBookNow: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Vehicle Details</h2>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                {/* Car Image */}
                <div className="h-52 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <svg className="w-24 h-24 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                    </svg>
                </div>

                <div className="px-6 py-5 space-y-5">
                    {/* Car Name & Price */}
                    <div className="flex justify-between items-start">
                        <h3 className="text-2xl font-bold text-gray-900">{car.name} {car.year}</h3>
                        <div className="text-right">
                            <div className="text-xl font-bold text-red-700">₱{car.dailyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</div>
                            <div className="text-xs text-gray-500">per day</div>
                        </div>
                    </div>

                    {/* Vehicle Info */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Vehicle Information</h3>
                        <div className="border-t border-gray-200">
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Type</span>
                                <span className="text-sm font-medium text-gray-900">{car.type}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Seating Capacity</span>
                                <span className="text-sm font-medium text-gray-900">{car.seats} seater</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Transmission</span>
                                <span className="text-sm font-medium text-gray-900">{car.transmission}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Fuel Type</span>
                                <span className="text-sm font-medium text-gray-900">{car.fuel}</span>
                            </div>
                            <div className="flex justify-between py-2 border-b border-gray-100">
                                <span className="text-sm text-gray-600">Status</span>
                                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-green-100 text-green-700 border border-green-200">{car.status}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex justify-center gap-3 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-white border border-gray-300 text-gray-700 text-sm font-bold rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Close
                    </button>
                    <button
                        onClick={onBookNow}
                        className="px-6 py-2 bg-red-800 text-white text-sm font-bold rounded-lg hover:bg-red-900 transition-colors"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    );
}


/* ───────────────────────────── Book Now Modal ───────────────────────────── */
function BookNowModal({ car, onClose, onSuccess }: {
    car: Car;
    onClose: () => void;
    onSuccess: () => void;
}) {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [startTime, setStartTime] = useState('08:00');
    const [endTime, setEndTime] = useState('08:00');
    const [pickUpLocation, setPickUpLocation] = useState('');
    const [purpose, setPurpose] = useState('');

    // Calculate days and total cost
    const days = useMemo(() => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 0;
    }, [startDate, endDate]);

    const totalCost = days * car.dailyRate;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto animate-[fadeInScale_0.3s_ease-out]">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-900">Book {car.name} {car.year}</h2>
                    <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
                        <FaTimes className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-6 py-5 space-y-4">
                    {/* Date  */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    {/* Time */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Start Time</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">End Time</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    {/* Pick-Up Location */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Pick-Up Location</label>
                        <div className="relative">
                            <FaMapMarkerAlt className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                            <input
                                type="text"
                                value={pickUpLocation}
                                onChange={(e) => setPickUpLocation(e.target.value)}
                                placeholder="Enter pick-up location"
                                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    {/* Purpose */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-1">Purpose</label>
                        <textarea
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            placeholder="e.g. Vacation trip, Business trip..."
                            rows={3}
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none"
                        />
                    </div>

                    {/* Cost Summary */}
                    {days > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <h4 className="text-sm font-bold text-gray-900 mb-2">Booking Summary</h4>
                            <div className="flex justify-between text-sm text-gray-600 mb-1">
                                <span>₱{car.dailyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })} × {days} day{days > 1 ? 's' : ''}</span>
                                <span className="font-semibold text-gray-900">₱{totalCost.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold text-gray-900 pt-2 border-t border-gray-200 mt-2">
                                <span>Total</span>
                                <span className="text-red-700">₱{totalCost.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 bg-red-500 text-white text-sm font-bold rounded-lg hover:bg-red-600 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onSuccess}
                        className="px-5 py-2 bg-gray-900 text-white text-sm font-bold rounded-lg hover:bg-gray-800 transition-colors"
                    >
                        Confirm Booking
                    </button>
                </div>
            </div>
        </div>
    );
}


/* ───────────────────────────── Success Modal ───────────────────────────── */
function SuccessModal({ message, onClose }: { message: string; onClose: () => void }) {
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30" onClick={onClose}></div>
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-8 text-center animate-[fadeInScale_0.3s_ease-out]">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FaCheckCircle className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Booking Submitted</h3>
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
