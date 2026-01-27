import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'About Us - VEHIX',
    description: 'Learn about VEHIX and Queen Rent A Car Cebu. Your trusted partner for car rental services.',
};

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-background">
            {/* Page Header */}
            <section className="bg-primary text-primary-foreground py-24 relative overflow-hidden">
                <div className="absolute inset-0 z-0 opacity-20">
                    <div className="absolute -left-20 -bottom-20 w-96 h-96 rounded-full bg-white blur-3xl"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">About VEHIX</h1>
                    <p className="text-xl text-primary-foreground/90 max-w-3xl leading-relaxed">
                        Your trusted partner for premium car rental services in Cebu
                    </p>
                </div>
            </section>

            {/* Company Story */}
            <section className="py-24 bg-card">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-16 items-center">
                        <div>
                            <h2 className="text-3xl font-bold mb-8 text-foreground tracking-tight">Our Story</h2>
                            <p className="text-foreground/70 mb-6 leading-relaxed">
                                VEHIX is the digital platform for Queen Rent A Car Cebu, bringing decades of
                                car rental expertise into the modern age. We've transformed the traditional
                                car rental experience into a seamless, technology-driven service.
                            </p>
                            <p className="text-foreground/70 mb-6 leading-relaxed">
                                Our mission is to provide reliable, affordable, and convenient car rental
                                solutions for both locals and tourists exploring the beautiful island of Cebu.
                            </p>
                            <p className="text-foreground/70 leading-relaxed">
                                With VEHIX, booking your perfect ride is just a few clicks away. We combine
                                cutting-edge technology with personalized service to ensure your journey
                                starts on the right foot.
                            </p>
                        </div>
                        <div className="h-[500px] bg-background rounded-3xl border border-border/50 flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent"></div>
                            <svg className="w-32 h-32 text-primary/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values Section */}
            <section className="py-24 bg-background">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-center mb-16 text-foreground tracking-tight">Our Values</h2>
                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="text-center group">
                            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-border/50 shadow-sm group-hover:scale-110 transition-transform">
                                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-4 text-foreground">Reliability</h3>
                            <p className="text-foreground/70 leading-relaxed">
                                Well-maintained vehicles and dependable service you can count on, every time.
                            </p>
                        </div>

                        <div className="text-center group">
                            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-border/50 shadow-sm group-hover:scale-110 transition-transform">
                                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-4 text-foreground">Convenience</h3>
                            <p className="text-foreground/70 leading-relaxed">
                                Quick online booking, flexible pickup options, and 24/7 customer support.
                            </p>
                        </div>

                        <div className="text-center group">
                            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-border/50 shadow-sm group-hover:scale-110 transition-transform">
                                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold mb-4 text-foreground">Customer First</h3>
                            <p className="text-foreground/70 leading-relaxed">
                                Your satisfaction is our priority. We go the extra mile to exceed expectations.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-24 bg-card border-y border-border/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-border">
                        <div className="py-4 md:py-0">
                            <div className="text-4xl font-bold text-primary mb-2">10+</div>
                            <div className="text-foreground/60 uppercase tracking-wider text-sm">Years of Service</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl font-bold text-primary mb-2">50+</div>
                            <div className="text-foreground/60 uppercase tracking-wider text-sm">Vehicles in Fleet</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl font-bold text-primary mb-2">5,000+</div>
                            <div className="text-foreground/60 uppercase tracking-wider text-sm">Happy Customers</div>
                        </div>
                        <div className="py-4 md:py-0">
                            <div className="text-4xl font-bold text-primary mb-2">24/7</div>
                            <div className="text-foreground/60 uppercase tracking-wider text-sm">Customer Support</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 bg-background text-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold mb-6 text-foreground tracking-tight">Ready to Rent with Us?</h2>
                    <p className="text-xl mb-10 text-foreground/70 max-w-2xl mx-auto">
                        Experience the VEHIX difference today
                    </p>
                    <a
                        href="/cars"
                        className="inline-block px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
                    >
                        Browse Our Fleet
                    </a>
                </div>
            </section>
        </div>
    );
}
