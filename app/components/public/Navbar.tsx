'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useAuthState } from '../../contexts/AuthContext';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('home');
    const pathname = usePathname();
    const { user } = useAuthState();
    const isHome = pathname === '/';

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        // Scroll Spy Logic
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveSection(entry.target.id);
                    }
                });
            },
            {
                threshold: [0, 0.25, 0.5, 0.75, 1], // Multiple thresholds
                rootMargin: "-40% 0px -40% 0px" // Trigger when element is in the middle 20% of screen
            }
        );

        // Sections to observe
        const sections = document.querySelectorAll('div[id], section[id]');
        sections.forEach((section) => observer.observe(section));

        // Initial check
        handleScroll();

        window.addEventListener('scroll', handleScroll);
        return () => {
            window.removeEventListener('scroll', handleScroll);
            sections.forEach((section) => observer.unobserve(section));
        };
    }, [pathname]); // Re-run if path changes

    // Positioning: Fixed on Home (overlay), Sticky otherwise
    const positionClass = isHome ? "fixed top-0 left-0 right-0" : "sticky top-0";

    // Appearance: Transparent on Home (unscrolled), Solid Primary otherwise
    const appearanceClass = isHome && !isScrolled
        ? "bg-transparent border-transparent"
        : "bg-primary backdrop-blur-md shadow-sm border-white/10";

    const navItems = [
        { name: 'Home', href: '/#hero', id: 'hero' },
        { name: 'Browse Cars', href: '/#cars', id: 'cars' },
        { name: 'About Us', href: '/#about', id: 'about' },
        { name: 'Contact', href: '/#contact', id: 'contact' },
    ];

    return (
        <nav className={`${positionClass} ${appearanceClass} z-50 border-b transition-all duration-300`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <Link href="/" className="flex items-center space-x-3">
                        <div className="relative h-10 w-32">
                            <Image
                                src="/images/Vehix_Logo_white.png"
                                alt="VEHIX"
                                fill
                                className="object-contain object-left"
                                priority
                            />
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8">
                        {navItems.map((item) => {
                            const isActive = isHome && activeSection === item.id;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`font-medium transition-all duration-300 relative py-2 
                                        ${isActive ? 'text-white' : 'text-white/70 hover:text-white'}
                                    `}
                                >
                                    {item.name}
                                    {/* Underline Indicator */}
                                    <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-secondary transform transition-transform duration-300 origin-left 
                                        ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}
                                    `} />
                                </Link>
                            );
                        })}

                        <div className="flex items-center space-x-3">
                            {user ? (
                                <Link
                                    href={user.role === 'customer' ? '/customer' : '/dashboard'}
                                    className="px-6 py-2.5 bg-white text-primary rounded-full hover:bg-gray-100 hover:scale-105 font-medium transition-all shadow-md"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href="/login"
                                        className="px-4 py-2 text-white hover:text-gray-200 font-medium transition-colors"
                                    >
                                        Log In
                                    </Link>
                                    <Link
                                        href="/signUp"
                                        className="px-6 py-2.5 bg-white text-primary rounded-full hover:bg-gray-100 hover:scale-105 font-medium transition-all shadow-md"
                                    >
                                        Sign Up
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            {isMobileMenuOpen ? (
                                <path d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {isMobileMenuOpen && (
                    <div className="md:hidden pb-4 border-t border-white/10 mt-2 pt-4 bg-primary rounded-b-xl">
                        <div className="flex flex-col space-y-3">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-3 py-2 rounded-lg font-medium transition-colors border-l-4 
                                        ${activeSection === item.id ? 'bg-white/10 border-secondary text-white' : 'border-transparent text-white/80 hover:bg-white/5'}
                                    `}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    {item.name}
                                </Link>
                            ))}
                            <div className="flex flex-col space-y-2 pt-3 border-t border-white/10">
                                {user ? (
                                    <Link
                                        href={user.role === 'customer' ? '/customer' : '/dashboard'}
                                        className="px-3 py-2 text-center bg-white text-primary rounded-lg hover:bg-gray-100 font-medium transition-colors"
                                        onClick={() => setIsMobileMenuOpen(false)}
                                    >
                                        Dashboard
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href="/login"
                                            className="px-3 py-2 text-center text-white hover:bg-white/10 rounded-lg font-medium transition-colors"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            Log In
                                        </Link>
                                        <Link
                                            href="/signUp"
                                            className="px-3 py-2 text-center bg-white text-primary rounded-lg hover:bg-gray-100 font-medium transition-colors"
                                            onClick={() => setIsMobileMenuOpen(false)}
                                        >
                                            Sign Up
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
