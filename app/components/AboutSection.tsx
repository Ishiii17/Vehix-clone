'use client';

import { useState } from 'react';
import { FaChevronDown, FaChevronUp, FaPlus, FaMinus } from 'react-icons/fa';

export default function AboutSection() {
    const [openFaq, setOpenFaq] = useState<number>(-1);

    return (
        <section className="w-full bg-background py-24">
            {/* Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-16 text-center">
                <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight text-foreground">About VEHIX</h2>
                <p className="text-xl text-foreground/80 max-w-3xl mx-auto leading-relaxed">
                    Your trusted partner for car rental services in Cebu
                </p>
            </div>

            {/* Company Story */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <div>
                        <h2 className="text-3xl font-bold mb-8 text-foreground tracking-tight">Our Story</h2>
                        <p className="text-foreground/70 mb-6 leading-relaxed">
                            VEHIX is the digital platform for Queen Rent A Car Cebu, a family-owned and operated car rental company based in Cebu, Philippines.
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
                    <div className="h-[500px] bg-card rounded-3xl border border-border/50 flex items-center justify-center relative overflow-hidden">
                        <img
                            src="/images/queen_profile.jpg"
                            alt="Queen Rent A Car Cebu"
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>
            </div>

            {/* Values Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24">
                <h2 className="text-3xl font-bold text-center mb-16 text-foreground tracking-tight">Our Values</h2>
                <div className="grid md:grid-cols-3 gap-12">
                    <div className="text-center group">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform">
                            <img src="/icons/insignia.png" alt="Reliability" className="w-16 h-16 object-contain" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4 text-foreground">Reliability</h3>
                        <p className="text-foreground/70 leading-relaxed">
                            Well-maintained vehicles and dependable service you can count on, every time.
                        </p>
                    </div>

                    <div className="text-center group">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform">
                            <img src="/icons/24-hours.png" alt="Convenience" className="w-16 h-16 object-contain" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4 text-foreground">Convenience</h3>
                        <p className="text-foreground/70 leading-relaxed">
                            Quick online booking, flexible pickup options, and customer support.
                        </p>
                    </div>

                    <div className="text-center group">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 transition-transform">
                            <img src="/icons/audience.png" alt="Customer First" className="w-16 h-16 object-contain" />
                        </div>
                        <h3 className="text-xl font-semibold mb-4 text-foreground">Customer First</h3>
                        <p className="text-foreground/70 leading-relaxed">
                            Your satisfaction is our priority. We go the extra mile to exceed expectations.
                        </p>
                    </div>
                </div>
            </div>


            {/* FAQ Section */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <h2 className="text-4xl font-bold text-center mb-12 text-foreground tracking-tight">Frequently Asked Questions</h2>

                <div className="grid md:grid-cols-2 gap-x-12 gap-y-3">
                    {faqs.map((faq, index) => (
                        <div key={index} className="border-b border-gray-100 last:border-0 pb-1">
                            <button
                                onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                                className="w-full py-4 flex items-start justify-between text-left group"
                            >
                                <span className={`font-semibold text-base transition-colors pr-6 ${openFaq === index ? 'text-primary' : 'text-gray-900 group-hover:text-primary'} `}>
                                    {faq.question}
                                </span>
                                <span className={`flex-shrink-0 mt-1 transition-transform duration-300 ${openFaq === index ? 'rotate-180' : 'rotate-0'}`}>
                                    {openFaq === index ? (
                                        <FaMinus className="w-3 h-3 text-primary" />
                                    ) : (
                                        <FaPlus className="w-3 h-3 text-gray-400 group-hover:text-primary" />
                                    )}
                                </span>
                            </button>
                            <div
                                className={`transition-all duration-300 ease-in-out overflow-hidden ${openFaq === index ? 'max-h-96 opacity-100 mb-4' : 'max-h-0 opacity-0'
                                    }`}
                            >
                                <div className="text-gray-500 leading-relaxed pr-6 text-sm">
                                    {faq.answer}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

const faqs = [
    {
        question: 'How do I book a car?',
        answer: 'Fill out the booking form on the website (select car, dates, and details). A booking becomes confirmed only after the down payment is received and verified by the owner.'
    },
    {
        question: 'Is a down payment required?',
        answer: 'Yes — a down payment is required to secure a booking. The booking is not considered confirmed until the down payment is verified.'
    },
    {
        question: 'What identification is required to rent?',
        answer: 'Two valid government-issued IDs are required. For foreigners, provide a passport and a driver’s license.'
    },
    {
        question: 'Do you accept online payments / credit card payments?',
        answer: 'Payments are made via bank transfer / Gcash.'
    },
    {
        question: 'What are the rental duration rules?',
        answer: 'Standard rental charge is per 24 hours (minimum 1 day). Sometimes half-day pricing is available; on busy days (e.g., weekends) a minimum of 1.5 days may apply. If rental terms can’t be agreed on, the booking won’t proceed.'
    },
    {
        question: 'Can I cancel or reschedule my booking?',
        answer: 'Yes — cancellations or extensions are allowed, but you must notify the owner. The system can send notifications (email/SMS) to the owner when a booking is cancelled or extended; the owner will then confirm any changes.'
    },
    {
        question: 'Which areas do you serve?',
        answer: 'Rentals are limited to Cebu Province. Travel outside the island is generally not allowed.'
    },
    {
        question: 'Do you provide insurance and who pays for damages?',
        answer: 'Vehicles have insurance, but customers are liable for damages as stated in the contract. Repair cost estimates are handled via the owner’s repair contact. Contracts detail damage responsibilities.'
    },
    {
        question: 'How many cars do you have and can I choose a specific vehicle?',
        answer: 'The fleet currently includes 8 cars. Customers can choose the exact vehicle (model or color) from the listing if available. Availability shown on the site reflects bookings, but a car is only “booked” after down payment verification.'
    },
    {
        question: 'Do the cars have GPS trackers?',
        answer: 'Yes — each vehicle is fitted with a SinoTrack GPS tracker and a kill-engine feature. Geo-fencing / tracker testing can be arranged if needed.'
    },
    {
        question: 'Will I receive booking confirmations or alerts?',
        answer: 'Yes — the system can notify the owner (and optionally the customer) by message or SMS on booking, cancellation, extension, or other booking updates.'
    },
    {
        question: 'Are maintenance records and car availability shown?',
        answer: 'Cars can be marked as unavailable when necessary. Currently maintenance is logged manually; the system can display status if you want maintenance visibility in the future.'
    },
    {
        question: 'Will the website connect to Facebook Messenger?',
        answer: 'Yes — the site will include links/integration to your Facebook page and Messenger so customers can continue using the channel they prefer.'
    },
    {
        question: 'How are rental agreements handled and signed?',
        answer: 'Contracts are signed before the rental starts. The system will support paperless forms / e-signatures so customers can sign agreements online before pickup.'
    }
];
