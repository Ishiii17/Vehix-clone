'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useMemo } from 'react';
import {
    FaThLarge,
    FaCalendarCheck,
    FaCalendarAlt,
    FaChartPie,
    FaCar,
    FaUsers,
    FaTicketAlt,
    FaClipboardList,
    FaCog,
    FaSignOutAlt
} from 'react-icons/fa';
import { useAuthState, useAuthActions } from '../../contexts/AuthContext';

const menuItems = [
    { name: 'Dashboard', icon: FaThLarge, href: '/dashboard', module: 'dashboard' },
    { name: 'Bookings', icon: FaCalendarCheck, href: '/dashboard/bookings', module: 'bookings' },
    { name: 'Calendar', icon: FaCalendarAlt, href: '/dashboard/calendar', module: 'calendar' },
    { name: 'Analytics', icon: FaChartPie, href: '/dashboard/analytics', module: 'analytics' },
    { name: 'Fleet', icon: FaCar, href: '/dashboard/fleet', module: 'fleet' },
    { name: 'Users', icon: FaUsers, href: '/dashboard/users', module: 'users' },
    { name: 'Vouchers', icon: FaTicketAlt, href: '/dashboard/vouchers', module: 'vouchers' },
    { name: 'System Logs', icon: FaClipboardList, href: '/dashboard/logs', module: 'system-logs' },
    { name: 'Settings', icon: FaCog, href: '/dashboard/settings', module: 'settings' },
];

export default function AdminSidebar() {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(false);
    const { user } = useAuthState();
    const { hasAccess, logout } = useAuthActions();

    // Filter menu items based on user permissions
    const visibleMenuItems = useMemo(() => {
        if (!user) return [];
        return menuItems.filter(item => hasAccess(item.module));
    }, [user, hasAccess]);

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
                        src="/images/Vehix_Logo_white.png"
                        alt="VEHIX Admin"
                        fill
                        className={`object-contain transition-opacity duration-300 ${isExpanded ? 'opacity-100' : 'opacity-0'}`}
                        priority
                    />
                    <Image
                        src="/icons/V - Icon_Logo.png"
                        alt=""
                        fill
                        className={`object-contain transition-opacity duration-300 ${isExpanded ? 'opacity-0' : 'opacity-100'}`}
                        priority
                    />
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
                {visibleMenuItems.map((item) => {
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
                    className={`flex items-center ${isExpanded ? 'space-x-3 px-4' : 'justify-center px-0'} py-3 w-full text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all`}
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
