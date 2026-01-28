'use client';

import { useState, useMemo } from 'react';

// Sample car data - in a real app, this would come from an API
const carsData = [
    { id: 1, name: 'Toyota Corolla', type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', price: 1500 },
    { id: 2, name: 'Honda Civic', type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', price: 1600 },
    { id: 3, name: 'Toyota Fortuner', type: 'SUV', seats: 7, transmission: 'Automatic', fuel: 'Diesel', price: 2500 },
    { id: 4, name: 'Mitsubishi Montero', type: 'SUV', seats: 7, transmission: 'Automatic', fuel: 'Diesel', price: 2800 },
    { id: 5, name: 'Toyota Hi-Ace', type: 'Van', seats: 7, transmission: 'Manual', fuel: 'Diesel', price: 3000 },
    { id: 6, name: 'Honda City', type: 'Sedan', seats: 5, transmission: 'Manual', fuel: 'Gasoline', price: 1400 },
    { id: 7, name: 'Nissan Navara', type: 'SUV', seats: 5, transmission: 'Automatic', fuel: 'Diesel', price: 2200 },
    { id: 8, name: 'Toyota Vios', type: 'Sedan', seats: 5, transmission: 'Automatic', fuel: 'Gasoline', price: 1300 },
];

export default function CarsSection() {
    // Filter states
    const [carType, setCarType] = useState('All Types');
    const [capacity, setCapacity] = useState('Any');
    const [transmission, setTransmission] = useState('All');
    const [fuelType, setFuelType] = useState('All');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    // Filtered cars based on selected filters
    const filteredCars = useMemo(() => {
        return carsData.filter((car) => {
            // Filter by car type
            if (carType !== 'All Types' && car.type !== carType) return false;

            // Filter by capacity
            if (capacity === '5 Seats' && car.seats !== 5) return false;
            if (capacity === '7 Seats' && car.seats !== 7) return false;

            // Filter by transmission
            if (transmission !== 'All' && car.transmission !== transmission) return false;

            // Filter by fuel type
            if (fuelType !== 'All' && car.fuel !== fuelType) return false;

            // Date filtering would typically check against booking availability
            // For now, we'll just return true if dates are set (placeholder logic)

            return true;
        });
    }, [carType, capacity, transmission, fuelType, startDate, endDate]);

    return (
        <section className="w-full bg-background py-20">
            {/* Header for the section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 text-center">
                <h2 className="text-4xl font-bold mb-4 tracking-tight text-foreground">Browse Our Fleet</h2>
                <p className="text-xl text-foreground/80">Find the perfect vehicle for your journey</p>
            </div>

            {/* Filters Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 mb-12">
                <div className="bg-card rounded-2xl shadow-lg border border-border/50 p-8 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold mb-6 text-foreground">Filter Cars</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Car Type */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">Car Type</label>
                            <select
                                value={carType}
                                onChange={(e) => setCarType(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                            >
                                <option>All Types</option>
                                <option>Sedan</option>
                                <option>SUV</option>
                            </select>
                        </div>

                        {/* Capacity */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">Capacity</label>
                            <select
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                            >
                                <option>Any</option>
                                <option>5 Seats</option>
                                <option>7 Seats</option>
                            </select>
                        </div>

                        {/* Transmission */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">Transmission</label>
                            <select
                                value={transmission}
                                onChange={(e) => setTransmission(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                            >
                                <option>All</option>
                                <option>Automatic</option>
                                <option>Manual</option>
                            </select>
                        </div>

                        {/* Fuel Type */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">Fuel Type</label>
                            <select
                                value={fuelType}
                                onChange={(e) => setFuelType(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all appearance-none"
                            >
                                <option>All</option>
                                <option>Gasoline</option>
                                <option>Diesel</option>
                            </select>
                        </div>

                        {/* Start Date */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-600"
                            />
                        </div>

                        {/* End Date */}
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">End Date</label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-gray-600"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Cars Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {filteredCars.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredCars.map((car) => (
                            <div key={car.id} className="bg-card rounded-2xl border border-border/50 hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden group flex flex-col">
                                {/* Image Area */}
                                <div className="h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
                                    <svg className="w-32 h-32 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                                    </svg>
                                </div>

                                {/* Content Area */}
                                <div className="p-6 flex flex-col flex-grow">
                                    <div className="flex justify-between items-start mb-4">
                                        <h3 className="text-xl font-bold text-foreground">{car.name}</h3>
                                        <div className="text-right">
                                            <div className="text-xl font-bold text-primary">₱{car.price.toLocaleString()}</div>
                                            <div className="text-xs text-foreground/60">per day</div>
                                        </div>
                                    </div>

                                    {/* Specs Grid */}
                                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 mb-6 text-sm text-foreground/70">
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                            </svg>
                                            <span>{car.seats} Seats</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                            <span>{car.transmission}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                            </svg>
                                            <span>{car.fuel}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <svg className="w-4 h-4 text-primary/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            <span>{car.type}</span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-border/50">
                                        <button className="w-full px-4 py-2 bg-white border border-gray-200 text-foreground font-medium rounded-xl hover:bg-gray-50 transition-colors text-sm">
                                            Details
                                        </button>
                                        <button className="w-full px-4 py-2 bg-primary text-white font-medium rounded-xl hover:bg-red-700 transition-colors text-sm shadow-md shadow-primary/20">
                                            Book Now
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-16">
                        <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-xl font-semibold text-foreground mb-2">No cars found</h3>
                        <p className="text-foreground/60">Try adjusting your filters to see more options.</p>
                    </div>
                )}
            </div>
        </section>
    );
}
