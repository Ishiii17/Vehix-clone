'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
    FaThLarge,
    FaCalendarAlt,
    FaCar,
    FaClipboardList,
    FaCommentDots,
    FaSignOutAlt
} from 'react-icons/fa';

const menuItems = [
    { name: 'Dashboard', icon: FaThLarge, href: '/customer' },
    { name: 'Browse Cars', icon: FaCar, href: '/customer/browse-cars' },
    { name: 'My Reservations', icon: FaClipboardList, href: '/customer/my-bookings' },
    { name: 'Calendar', icon: FaCalendarAlt, href: '/customer/calendar' },
    { name: 'Feedback', icon: FaCommentDots, href: '/customer/feedback' },
];

export default function CustomerSidebar() {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(false);
    const { logout } = useAuth();

    return (
        <aside
            className={`fixed inset-y-0 left-0 bg-primary text-white transition-all duration-300 z-30 hidden lg:flex flex-col shadow-2xl ${isExpanded ? 'w-56' : 'w-20'
                }`}
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
        >
            {/* Logo Area */}
            <div className="flex items-center justify-center h-24 shrink-0 px-2">
                <div className={`relative hover:scale-75 transition-all duration-300 cursor-pointer ${isExpanded ? 'h-16 w-24' : 'h-8 w-8'
                    }`}>
                    <Image
                        src={isExpanded ? "/images/Vehix_Logo_white.png" : "/icons/V - Icon_Logo.png"}
                        alt="VEHIX Customer"
                        fill
                        className="object-contain"
                        priority
                    />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`flex items-center ${isExpanded ? 'space-x-3 px-4' : 'justify-center px-0'} py-3 rounded-lg transition-all ${isActive
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:bg-white/10 hover:text-white'
                                }`}
                            title={!isExpanded ? item.name : undefined}
                        >
                            <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-white/70'}`} />
                            {isExpanded && (
                                <span className="text-sm tracking-wide whitespace-nowrap overflow-hidden">
                                    {item.name}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout Footer */}
            <div className="p-4 border-t border-white/10 shrink-0">
                <button
                    onClick={logout}
                    className={`flex items-center ${isExpanded ? 'space-x-3 px-4' : 'justify-center px-0'} py-3 w-full text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all cursor-pointer`}
                    title={!isExpanded ? 'Logout' : undefined}
                >
                    <FaSignOutAlt className="w-4 h-4 shrink-0" />
                    {isExpanded && (
                        <span className="text-sm font-medium tracking-wide whitespace-nowrap">
                            Logout
                        </span>
                    )}
                </button>
            </div>
        </aside>
    );
}