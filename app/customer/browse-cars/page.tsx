'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FaFilter, FaUsers, FaCar, FaCog, FaGasPump, FaCheckCircle, FaTimes, FaShoppingCart, FaTrash } from 'react-icons/fa';
import { supabase } from '../../lib/supabase';
import { useCart } from '../../contexts/CartContext';
import type { Car } from '@/app/types/database';

export default function CarsPage() {
    const [cars, setCars] = useState<Car[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { addCar, removeCar, isInCart, items } = useCart();
    const router = useRouter();
    const [showCart, setShowCart] = useState(false);
    const cartRef = useRef<HTMLDivElement>(null);

    // Close cart dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
                setShowCart(false);
            }
        };
        if (showCart) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showCart]);

    useEffect(() => {
        async function fetchCars() {
            const { data, error } = await supabase
                .from('car')
                .select('*')
                .eq('status', 'available');
            if (!error && data) {
                setCars(data as Car[]);
            }
            setIsLoading(false);
        }
        fetchCars();
    }, []);

    // Filter states
    const [carType, setCarType] = useState('All');
    const [capacity, setCapacity] = useState('All');
    const [transmission, setTransmission] = useState('All');
    const [fuelType, setFuelType] = useState('All');

    // Modal state
    const [detailsCar, setDetailsCar] = useState<Car | null>(null);

    // Filtered cars
    const filteredCars = useMemo(() => {
        return cars.filter((car) => {
            if (carType !== 'All' && car.type !== carType) return false;
            if (capacity !== 'All') {
                const seatNum = parseInt(capacity);
                if (car.capacity !== seatNum) return false;
            }
            if (transmission !== 'All' && car.transmission !== transmission) return false;
            if (fuelType !== 'All' && car.fuel_type !== fuelType) return false;
            return true;
        });
    }, [cars, carType, capacity, transmission, fuelType]);

    const clearFilters = () => {
        setCarType('All');
        setCapacity('All');
        setTransmission('All');
        setFuelType('All');
    };

    const hasActiveFilters = carType !== 'All' || capacity !== 'All' || transmission !== 'All' || fuelType !== 'All';

    const handleAddToCart = (car: Car) => {
        addCar(car);
    };

    const handleGoToCheckout = () => {
        router.push('/customer/bookings');
    };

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
                </div>
            </div>

            {/* Results Count */}
            <p className="text-sm font-bold text-gray-900">
                {isLoading ? 'Loading...' : `${filteredCars.length} Results`}
            </p>

            {/* Car Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredCars.map((car) => {
                    const inCart = isInCart(car.car_id);
                    return (
                        <div key={car.car_id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
                            {/* Image Area */}
                            <div className="h-44 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                                {inCart && (
                                    <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1 z-10">
                                        <FaCheckCircle className="w-3 h-3" />
                                        In Cart
                                    </div>
                                )}
                                <svg className="w-20 h-20 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                                </svg>
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                {/* Name */}
                                <h3 className="text-base font-bold text-gray-900 mb-2">{car.brand} {car.model} {car.year}</h3>

                                {/* Specs 2x2 Grid */}
                                <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 mb-3 text-xs text-gray-700">
                                    <div className="flex items-center gap-1.5">
                                        <FaUsers className="w-3 h-3 text-red-700" />
                                        <span>{car.capacity} seater</span>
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
                                        <span>{car.fuel_type}</span>
                                    </div>
                                </div>

                                {/* Price */}
                                <p className="text-sm mb-4">
                                    <span className="text-red-700 font-bold">₱{car.rate_per_day.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                                    <span className="text-gray-500 ml-1">/ day</span>
                                </p>

                                {/* Buttons */}
                                <div className="grid grid-cols-2 gap-2">
                                    {inCart ? (
                                        <button
                                            onClick={() => removeCar(car.car_id)}
                                            className="px-3 py-2 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-1 group"
                                        >
                                            <FaCheckCircle className="w-3 h-3 group-hover:hidden" />
                                            <FaTimes className="w-3 h-3 hidden group-hover:block" />
                                            <span className="group-hover:hidden">In Cart</span>
                                            <span className="hidden group-hover:inline">Remove</span>
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleAddToCart(car)}
                                            className="px-3 py-2 bg-red-800 text-white text-xs font-bold rounded-lg hover:bg-red-900 transition-colors"
                                        >
                                            Add to Cart
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setDetailsCar(car)}
                                        className="px-3 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-50 transition-colors"
                                    >
                                        Details
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty State */}
            {!isLoading && filteredCars.length === 0 && (
                <div className="text-center py-16">
                    <FaCar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-500 mb-2">No cars found</h3>
                    <p className="text-gray-400">Try adjusting your filters to see more options.</p>
                </div>
            )}

            {/* Floating Cart Button */}
            {items.length > 0 && (
                <div ref={cartRef} className="fixed bottom-6 right-6 z-40">
                    {/* Mini Cart Dropdown */}
                    {showCart && (
                        <div className="absolute bottom-16 right-0 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-[fadeInScale_0.2s_ease-out]">
                            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                                <h4 className="text-sm font-bold text-gray-900">Your Cart ({items.length})</h4>
                                <button onClick={() => setShowCart(false)} className="text-gray-400 hover:text-gray-600">
                                    <FaTimes className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                                {items.map((item) => (
                                    <div key={item.car.car_id} className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{item.car.brand} {item.car.model}</p>
                                            <p className="text-xs text-gray-500">{item.car.year} &middot; ₱{item.car.rate_per_day.toLocaleString('en-PH', { minimumFractionDigits: 2 })}/day</p>
                                        </div>
                                        <button
                                            onClick={() => removeCar(item.car.car_id)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                                        >
                                            <FaTrash className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <div className="p-4">
                                <button
                                    onClick={handleGoToCheckout}
                                    className="w-full px-4 py-2.5 bg-red-800 text-white text-sm font-bold rounded-xl hover:bg-red-900 transition-colors"
                                >
                                    Checkout
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Floating Button */}
                    <button
                        onClick={() => setShowCart(!showCart)}
                        className="w-14 h-14 bg-red-800 text-white rounded-full shadow-lg hover:bg-red-900 transition-all hover:scale-105 flex items-center justify-center relative"
                    >
                        <FaShoppingCart className="w-5 h-5" />
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-white text-red-800 text-xs font-bold rounded-full flex items-center justify-center border-2 border-red-800">
                            {items.length}
                        </span>
                    </button>
                </div>
            )}

            {/* Details Modal */}
            {detailsCar && (
                <CarDetailsModal
                    car={detailsCar}
                    inCart={isInCart(detailsCar.car_id)}
                    onClose={() => setDetailsCar(null)}
                    onAddToCart={() => { handleAddToCart(detailsCar); setDetailsCar(null); }}
                />
            )}
        </div>
    );
}


/* ───────────────────────────── Car Details Modal ───────────────────────────── */
function CarDetailsModal({ car, inCart, onClose, onAddToCart }: {
    car: Car;
    inCart: boolean;
    onClose: () => void;
    onAddToCart: () => void;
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
                        <h3 className="text-2xl font-bold text-gray-900">{car.brand} {car.model} {car.year}</h3>
                        <div className="text-right">
                            <div className="text-xl font-bold text-red-700">₱{car.rate_per_day.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</div>
                            <div className="text-xs text-gray-500">per day</div>
                        </div>
                    </div>

                    {/* Vehicle Info */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 mb-2">Vehicle Information</h3>
                        <div className="border-t border-gray-200">
                            {[
                                ['Type', car.type],
                                ['Seating Capacity', `${car.capacity} seater`],
                                ['Transmission', car.transmission],
                                ['Fuel Type', car.fuel_type],
                                ['Status', car.status.charAt(0).toUpperCase() + car.status.slice(1)],
                            ].map(([label, value]) => (
                                <div key={label} className="flex justify-between py-2 border-b border-gray-100">
                                    <span className="text-sm text-gray-600">{label}</span>
                                    {label === 'Status' ? (
                                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-green-100 text-green-700 border border-green-200">{value}</span>
                                    ) : (
                                        <span className="text-sm font-medium text-gray-900">{value}</span>
                                    )}
                                </div>
                            ))}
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
                    {!inCart && (
                        <button
                            onClick={onAddToCart}
                            className="px-6 py-2 bg-red-800 text-white text-sm font-bold rounded-lg hover:bg-red-900 transition-colors"
                        >
                            Add to Cart
                        </button>
                    )}
                    {inCart && (
                        <span className="px-6 py-2 bg-green-100 text-green-700 text-sm font-bold rounded-lg flex items-center gap-2">
                            <FaCheckCircle className="w-4 h-4" />
                            Already in Cart
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
