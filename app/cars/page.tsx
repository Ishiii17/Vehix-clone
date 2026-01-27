import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Browse Cars - VEHIX',
    description: 'Browse our premium fleet of rental vehicles. Find the perfect car for your needs in Cebu.',
};

export default function CarsPage() {
    return (
        <div className="min-h-screen bg-background">
            {/* Page Header */}
            <section className="bg-primary text-primary-foreground py-20 relative overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-20">
                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white blur-3xl"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <h1 className="text-4xl font-bold mb-4 tracking-tight">Browse Our Fleet</h1>
                    <p className="text-xl text-primary-foreground/80">Find the perfect vehicle for your journey</p>
                </div>
            </section>

            {/* Filters Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
                <div className="bg-card rounded-2xl shadow-lg border border-border/50 p-8 backdrop-blur-sm">
                    <h2 className="text-lg font-semibold mb-6 text-foreground">Filter Cars</h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">
                                Car Type
                            </label>
                            <select className="w-full px-4 py-3 bg-input/30 border border-input rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                                <option>All Types</option>
                                <option>Sedan</option>
                                <option>SUV</option>
                                <option>Van</option>
                                <option>Luxury</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">
                                Transmission
                            </label>
                            <select className="w-full px-4 py-3 bg-input/30 border border-input rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                                <option>All</option>
                                <option>Automatic</option>
                                <option>Manual</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">
                                Seats
                            </label>
                            <select className="w-full px-4 py-3 bg-input/30 border border-input rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                                <option>Any</option>
                                <option>4-5 Seats</option>
                                <option>6-7 Seats</option>
                                <option>8+ Seats</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-foreground/70 mb-2">
                                Price Range
                            </label>
                            <select className="w-full px-4 py-3 bg-input/30 border border-input rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                                <option>Any Price</option>
                                <option>₱1000 - ₱2000</option>
                                <option>₱2000 - ₱3000</option>
                                <option>₱3000+</option>
                            </select>
                        </div>
                    </div>
                </div>
            </section>

            {/* Cars Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Sample Car Card - This will be replaced with actual data */}
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="bg-card rounded-2xl border border-border/50 hover:border-primary/50 hover:shadow-lg transition-all overflow-hidden group">
                            <div className="h-56 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-primary">
                                    Premium
                                </div>
                                <svg className="w-24 h-24 text-gray-300 group-hover:scale-105 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                                </svg>
                            </div>
                            <div className="p-6">
                                <h3 className="text-xl font-bold mb-2 text-foreground">Toyota Corolla {i}</h3>
                                <div className="flex items-center gap-4 text-sm text-foreground/60 mb-6">
                                    <span className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        5 Seats
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                        Automatic
                                    </span>
                                </div>
                                <div className="flex items-center justify-between pt-4 border-t border-border">
                                    <div>
                                        <span className="text-2xl font-bold text-primary">₱1,500</span>
                                        <span className="text-foreground/60 text-sm">/day</span>
                                    </div>
                                    <button className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors font-medium text-sm">
                                        Book Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
