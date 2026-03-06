'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { supabase } from './lib/supabase';
import { FaChevronLeft, FaChevronRight, FaArrowDown } from 'react-icons/fa';

// Components
import CarsSection from './components/public/CarsSection';
import AboutSection from './components/public/AboutSection';

// Reveal Animation Component
function RevealSection({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.15, // Trigger when 15% of the element is visible
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`section-hidden ${isVisible ? 'section-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export default function HomePage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [testimonials, setTestimonials] = useState<{ name: string; quote: string }[]>([]);

  // Contact form state
  const [contactForm, setContactForm] = useState({ firstName: '', lastName: '', email: '', phone: '', message: '' });
  const [contactStatus, setContactStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contactForm.firstName.trim() || !contactForm.email.trim() || !contactForm.message.trim()) return;
    setContactStatus('sending');
    const { error } = await supabase.from('contact_messages').insert({
      first_name: contactForm.firstName.trim(),
      last_name: contactForm.lastName.trim(),
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim() || null,
      message: contactForm.message.trim(),
    });
    if (error) {
      console.error('Contact form error:', error.message);
      setContactStatus('error');
      setTimeout(() => setContactStatus('idle'), 3000);
    } else {
      setContactStatus('sent');
      setContactForm({ firstName: '', lastName: '', email: '', phone: '', message: '' });
      setTimeout(() => setContactStatus('idle'), 4000);
    }
  }

  useEffect(() => {
    async function fetchTestimonials() {
      const { data } = await supabase
        .from('feedback')
        .select('message, rating, users(first_name, last_name)')
        .gte('rating', 4)
        .order('date_posted', { ascending: false })
        .limit(10);
      if (data) {
        const mapped = data
          .map((f: Record<string, unknown>) => {
            const user = Array.isArray(f.users) ? f.users[0] as Record<string, unknown> : f.users as Record<string, unknown> | null;
            return {
              name: user ? `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim() || 'Customer' : 'Customer',
              quote: String(f.message ?? ''),
            };
          })
          .filter(t => t.quote.length > 0);
        setTestimonials(mapped);
        setCurrentTestimonial(0);
      }
    }
    fetchTestimonials();
  }, []);


  const handleNext = () => {
    if (testimonials.length === 0) return;
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    if (testimonials.length === 0) return;
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    // Main Container
    <div className="bg-background text-foreground">

      {/* 1. Hero Section - No Reveal (Always Visible initially, or different animation) */}
      <section id="hero" className="h-screen w-full relative flex items-center justify-center snap-start bg-stone-900 border-b border-white/5">

        {/* Background */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent z-10" />
          <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1485291571150-772bcfc10da5?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center" />
        </div>

        {/* Hero Content */}
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 w-full pt-16">
          <div className="max-w-3xl">
            <h2 className="text-white text-lg md:text-xl font-medium mb-2 tracking-wide">Queen Car Rental</h2>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight mb-6 mt-2">
              UNLOCK YOUR <br />
              TRAVEL EXPERIENCE
            </h1>
            <p className="text-gray-300 text-sm md:text-base max-w-xl mb-10 leading-relaxed">
              Book your next car rental with Queen Car Rental. Experience the freedom of the open road with our reliable and affordable vehicles.
            </p>
            <Link
              href="#booking"
              className="inline-block bg-primary text-white px-10 py-4 font-bold text-sm uppercase tracking-wider hover:bg-red-800 transition-colors shadow-lg rounded-lg"
            >
              Book Now
            </Link>
          </div>
        </RevealSection>

        {/* Scroll Down Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center animate-bounce text-white/80">
          <span className="text-xs font-medium uppercase tracking-widest mb-2">Scroll Down</span>
          <FaArrowDown className="w-5 h-5" />
        </div>
      </section>


      {/* 2. Home Context - Booking Steps */}
      <div id="booking" className="snap-start min-h-screen bg-white flex flex-col justify-center">
        {/* Booking Steps Section */}
        <section className="py-10 bg-white relative w-full">
          <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">Quick & Easy Car Booking</h2>
              <p className="text-gray-500 max-w-2xl mx-auto text-sm">
                Book your next car rental with Queen Car Rental. Experience the freedom of the open road with our reliable and affordable vehicles.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Step 1 */}
              <div className="bg-gray-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-300 group border border-transparent hover:border-gray-100 relative overflow-hidden text-center md:text-left">
                <div className="absolute -right-4 -top-4 text-9xl font-bold text-gray-200/50 group-hover:text-red-50/50 transition-colors pointer-events-none select-none">1</div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300 relative z-10 mx-auto md:mx-0">
                  <div className="relative w-10 h-10">
                    <Image
                      src="/icons/SearchCar.png"
                      alt="Search Car"
                      fill
                      className="object-contain group-hover:text-primary transition-colors"
                    />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">Search for a Car</h3>
                <p className="text-sm text-gray-500 leading-relaxed relative z-10">
                  Enter your rental dates and preferences to find available cars.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-gray-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-300 group border border-transparent hover:border-gray-100 relative overflow-hidden text-center md:text-left">
                <div className="absolute -right-4 -top-4 text-9xl font-bold text-gray-200/50 group-hover:text-red-50/50 transition-colors pointer-events-none select-none">2</div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-100 transition-transform duration-300 relative z-10 mx-auto md:mx-0">
                  <div className="relative w-10 h-10">
                    <Image
                      src="/icons/ChooseRide.png"
                      alt="Search Car"
                      fill
                      className="object-contain group-hover:text-primary transition-colors"
                    />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">Choose Your Ride</h3>
                <p className="text-sm text-gray-500 leading-relaxed relative z-10">
                  Browse through available cars and pick the one that suits your needs.
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-gray-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-300 group border border-transparent hover:border-gray-100 relative overflow-hidden text-center md:text-left">
                <div className="absolute -right-4 -top-4 text-9xl font-bold text-gray-200/50 group-hover:text-red-50/50 transition-colors pointer-events-none select-none">3</div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300 relative z-10 mx-auto md:mx-0">
                  <div className="relative w-10 h-10">
                    <Image
                      src="/icons/ConfirmBook.png"
                      alt="Search Car"
                      fill
                      className="object-contain group-hover:text-primary transition-colors"
                    />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">Confirm Booking</h3>
                <p className="text-sm text-gray-500 leading-relaxed relative z-10">
                  Select date, view rental terms and confirm your booking.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-gray-50 rounded-3xl p-8 hover:bg-white hover:shadow-xl transition-all duration-300 group border border-transparent hover:border-gray-100 relative overflow-hidden text-center md:text-left">
                <div className="absolute -right-4 -top-4 text-9xl font-bold text-gray-200/50 group-hover:text-red-50/50 transition-colors pointer-events-none select-none">4</div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform duration-300 relative z-10 mx-auto md:mx-0">
                  <div className="relative w-10 h-10">
                    <Image
                      src="/icons/PickupDrive.png"
                      alt="Search Car"
                      fill
                      className="object-contain group-hover:text-primary transition-colors"
                    />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 relative z-10">Pick Up and Drive</h3>
                <p className="text-sm text-gray-500 leading-relaxed relative z-10">
                  Pick up your car at the designated location and enjoy your tour.
                </p>
              </div>
            </div>
          </RevealSection>
        </section>
      </div>

      {/* 3. Browse Car Page Context */}
      <div id="cars" className="snap-start min-h-screen">
        <RevealSection className="w-full">
          <CarsSection />
        </RevealSection>
      </div>

      {/* 4. About Us Page Context */}
      <div id="about" className="snap-start min-h-screen">
        <RevealSection className="w-full">
          <AboutSection />
        </RevealSection>
      </div>

      {/* 5. Testimonials Section */}
      <div id="testimonials" className="snap-start min-h-screen flex items-center justify-center bg-[#FFF9C4]">
        <section className="py-24 w-full">
          <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-16 items-center">

              {/* Left Column */}
              <div className="relative">
                <h2 className="text-5xl font-bold text-slate-900 leading-tight mb-8">
                  What Our Customers Say <br />
                  About Us
                </h2>
                <p className="text-slate-700 mb-8 max-w-md">
                  Discover how our clients enjoyed smooth rides and excellent service with Queen Rent A Car.
                </p>

                {/* Navigation Buttons */}
                <div className="flex gap-4 mt-8">
                  <button
                    onClick={handlePrev}
                    className="p-3 rounded-full border border-slate-300 hover:bg-white hover:shadow-md transition-all group"
                  >
                    <FaChevronLeft className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
                  </button>
                  <button
                    onClick={handleNext}
                    className="p-3 rounded-full border border-slate-300 hover:bg-white hover:shadow-md transition-all group"
                  >
                    <FaChevronRight className="w-5 h-5 text-slate-600 group-hover:text-primary transition-colors" />
                  </button>
                </div>
              </div>

              {/* Right Column - Card */}
              <div className="bg-white p-10 rounded-2xl shadow-xl relative min-h-[300px] flex flex-col justify-center">
                <div className="text-6xl text-gray-200 font-serif absolute -top-4 left-8">
                  &ldquo;
                </div>

                {testimonials.length > 0 ? (
                  <div key={currentTestimonial} className="relative z-10 animate-fade-in-up">
                    <p className="text-gray-600 leading-relaxed text-lg italic mb-8">
                      &ldquo;{testimonials[currentTestimonial].quote}&rdquo;
                    </p>

                    <div className="border-t border-gray-100 pt-6">
                      <h4 className="font-bold text-xl text-gray-900">{testimonials[currentTestimonial].name}</h4>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400 italic text-center">No reviews yet.</p>
                )}
              </div>

            </div>
          </RevealSection>
        </section>
      </div>

      {/* 6. CTA / Contact */}
      <div id="contact" className="snap-start min-h-screen bg-zinc-50 flex items-center justify-center">
        <section className="w-full">
          <RevealSection className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-bold text-red-700 mb-2">Contact Us</h2>
              <p className="text-gray-600 text-sm font-medium">We would love to hear from you!</p>
              <p className="text-gray-500 text-xs">Send us a message and we&apos;ll contact you back.</p>
            </div>

            <form className="space-y-6" onSubmit={handleContactSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="text"
                  placeholder="First Name"
                  required
                  value={contactForm.firstName}
                  onChange={(e) => setContactForm(f => ({ ...f, firstName: e.target.value }))}
                  className="w-full bg-gray-200 border-none px-4 py-3 rounded text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-primary outline-none"
                />
                <input
                  type="text"
                  placeholder="Last Name"
                  value={contactForm.lastName}
                  onChange={(e) => setContactForm(f => ({ ...f, lastName: e.target.value }))}
                  className="w-full bg-gray-200 border-none px-4 py-3 rounded text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full bg-gray-200 border-none px-4 py-3 rounded text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-primary outline-none"
                />
                <input
                  type="tel"
                  placeholder="+63 9XX XXX XXXX"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm(f => ({ ...f, phone: e.target.value }))}
                  className="w-full bg-gray-200 border-none px-4 py-3 rounded text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-primary outline-none"
                />
              </div>

              <textarea
                placeholder="Message"
                required
                rows={6}
                value={contactForm.message}
                onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))}
                className="w-full bg-gray-200 border-none px-4 py-3 rounded text-sm placeholder:text-gray-500 focus:ring-2 focus:ring-primary outline-none resize-none"
              ></textarea>

              {contactStatus === 'sent' && (
                <p className="text-center text-green-600 font-semibold text-sm">Message sent successfully! We&apos;ll get back to you soon.</p>
              )}
              {contactStatus === 'error' && (
                <p className="text-center text-red-600 font-semibold text-sm">Something went wrong. Please try again.</p>
              )}

              <div className="flex justify-center mt-8">
                <button
                  type="submit"
                  disabled={contactStatus === 'sending'}
                  className="bg-primary text-white px-16 py-3 font-bold text-sm uppercase tracking-wider rounded shadow-md hover:bg-red-800 transition-colors disabled:opacity-50"
                >
                  {contactStatus === 'sending' ? 'Sending...' : 'Send'}
                </button>
              </div>
            </form>
          </RevealSection>
        </section>
      </div>

    </div>
  );
}
