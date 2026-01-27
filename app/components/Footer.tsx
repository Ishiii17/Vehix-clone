import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-primary text-white border-t border-white/10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                    {/* Company Info */}
                    <div className="col-span-1 md:col-span-2">
                        <div className="flex items-center space-x-3 mb-6">
                            <div className="relative h-10 w-32">
                                <Image
                                    src="/images/Vehix_Logo_white.png"
                                    alt="VEHIX"
                                    fill
                                    className="object-contain object-left"
                                />
                            </div>
                        </div>
                        <p className="text-white mb-6 max-w-md leading-relaxed">
                            Premium car rental booking and fleet management system for Queen Rent A Car Cebu.
                            Your journey starts here.
                        </p>
                        <div className="flex space-x-4">
                            <a href="#" className="text-white hover:text-gray-200 transition-colors" aria-label="Facebook">
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <Link href="/" className="text-white hover:text-gray-200 transition-colors">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/cars" className="text-white hover:text-gray-200 transition-colors">
                                    Browse Cars
                                </Link>
                            </li>
                            <li>
                                <Link href="/about" className="text-white hover:text-gray-200 transition-colors">
                                    About Us
                                </Link>
                            </li>
                            <li>
                                <Link href="/login" className="text-white hover:text-gray-200 transition-colors">
                                    Login
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-white font-semibold mb-4">Contact</h3>
                        <ul className="space-y-2 text-white">
                            <li>Cebu City, Philippines</li>
                            <li>
                                <a href="mailto:info@vehix.com" className="hover:text-gray-200 transition-colors">
                                    info@vehix.com
                                </a>
                            </li>
                            <li>
                                <a href="tel:+639123456789" className="hover:text-gray-200 transition-colors">
                                    +63 912 345 6789
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-white/10 mt-8 pt-8 text-center text-white text-sm">
                    <p>&copy; {currentYear} VEHIX - Queen Rent A Car Cebu. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
