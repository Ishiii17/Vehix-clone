'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export default function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    return (
        <nav className="bg-primary backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-white/10">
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
                        <Link href="/" className="text-white hover:text-gray-200 font-medium transition-colors">
                            Home
                        </Link>
                        <Link href="/cars" className="text-white hover:text-gray-200 font-medium transition-colors">
                            Browse Cars
                        </Link>
                        <Link href="/about" className="text-white hover:text-gray-200 font-medium transition-colors">
                            About Us
                        </Link>
                        <div className="flex items-center space-x-3">
                            <Link
                                href="/login"
                                className="px-4 py-2 text-white hover:text-gray-200 font-medium transition-colors"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/register"
                                className="px-6 py-2.5 bg-white text-primary rounded-full hover:bg-gray-100 hover:scale-105 font-medium transition-all shadow-md"
                            >
                                Sign Up
                            </Link>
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
                    <div className="md:hidden pb-4 border-t border-white/10 mt-2 pt-4">
                        <div className="flex flex-col space-y-3">
                            <Link
                                href="/"
                                className="px-3 py-2 text-white hover:bg-white/10 rounded-lg font-medium transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link
                                href="/cars"
                                className="px-3 py-2 text-white hover:bg-white/10 rounded-lg font-medium transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                Browse Cars
                            </Link>
                            <Link
                                href="/about"
                                className="px-3 py-2 text-white hover:bg-white/10 rounded-lg font-medium transition-colors"
                                onClick={() => setIsMobileMenuOpen(false)}
                            >
                                About Us
                            </Link>
                            <div className="flex flex-col space-y-2 pt-3 border-t border-white/10">
                                <Link
                                    href="/login"
                                    className="px-3 py-2 text-center text-white hover:bg-white/10 rounded-lg font-medium transition-colors"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    Log In
                                </Link>
                                <Link
                                    href="/register"
                                    className="px-3 py-2 text-center bg-white text-primary rounded-lg hover:bg-gray-100 font-medium transition-colors"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    Sign Up
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
}
