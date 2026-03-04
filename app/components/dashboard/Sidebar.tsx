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
    FaSignOutAlt,
    FaTimes,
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

interface SidebarProps {
    isMobileOpen?: boolean;
    onClose?: () => void;
}

export default function AdminSidebar({ isMobileOpen = false, onClose }: SidebarProps) {
    const pathname = usePathname();
    const [isExpanded, setIsExpanded] = useState(false);
    const { user } = useAuthState();
    const { hasAccess, logout } = useAuthActions();

    const visibleMenuItems = useMemo(() => {
        if (!user) return [];
        return menuItems.filter(item => hasAccess(item.module));
    }, [user, hasAccess]);

    const navLinks = (mobile = false) => visibleMenuItems.map((item) => {
        const isActive = pathname === item.href;
        return (
            <Link
                key={item.name}
                href={item.href}
                onClick={mobile ? onClose : undefined}
                className={`flex items-center ${mobile || isExpanded ? 'space-x-3 px-4' : 'justify-center px-0'} py-3 rounded-lg transition-all ${
                    isActive
                        ? 'bg-white/20 text-white font-semibold'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
                title={!mobile && !isExpanded ? item.name : undefined}
            >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-white/70'}`} />
                {(mobile || isExpanded) && (
                    <span className="text-sm tracking-wide whitespace-nowrap overflow-hidden">
                        {item.name}
                    </span>
                )}
            </Link>
        );
    });

    return (
        <>
            {/* ── Desktop sidebar (hover-to-expand) ────────────────── */}
            <aside
                className={`fixed inset-y-0 left-0 bg-primary text-white transition-all duration-300 z-30 hidden lg:flex flex-col shadow-2xl ${
                    isExpanded ? 'w-56' : 'w-20'
                }`}
                onMouseEnter={() => setIsExpanded(true)}
                onMouseLeave={() => setIsExpanded(false)}
            >
                {/* Logo */}
                <div className="flex items-center justify-center h-24 shrink-0 px-2">
                    <div className={`relative hover:scale-75 transition-all duration-300 cursor-pointer ${isExpanded ? 'h-16 w-24' : 'h-8 w-8'}`}>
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

                {/* Nav */}
                <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
                    {navLinks(false)}
                </nav>

                {/* Logout */}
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

            {/* ── Mobile drawer ─────────────────────────────────────── */}
            {isMobileOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="lg:hidden fixed inset-0 bg-black/50 z-40"
                        onClick={onClose}
                    />

                    {/* Drawer */}
                    <aside className="lg:hidden fixed inset-y-0 left-0 w-64 bg-primary text-white z-50 flex flex-col shadow-2xl">
                        {/* Header row with logo + close */}
                        <div className="flex items-center justify-between h-20 px-4 shrink-0">
                            <div className="relative h-10 w-28">
                                <Image
                                    src="/images/Vehix_Logo_white.png"
                                    alt="VEHIX Admin"
                                    fill
                                    className="object-contain object-left"
                                    priority
                                />
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-white/70 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                                aria-label="Close menu"
                            >
                                <FaTimes className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Nav */}
                        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                            {navLinks(true)}
                        </nav>

                        {/* Logout */}
                        <div className="p-4 border-t border-white/10 shrink-0">
                            <button
                                onClick={() => { logout(); onClose?.(); }}
                                className="flex items-center space-x-3 px-4 py-3 w-full text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                            >
                                <FaSignOutAlt className="w-4 h-4 shrink-0" />
                                <span className="text-sm font-medium tracking-wide">Logout</span>
                            </button>
                        </div>
                    </aside>
                </>
            )}
        </>
    );
}
