'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
    FaThLarge,
    FaCalendarCheck,
    FaCalendarAlt,
    FaChartPie,
    FaCar,
    FaUsers,
    FaTicketAlt,
    FaCog,
    FaSignOutAlt
} from 'react-icons/fa';

const menuItems = [
    { name: 'Dashboard', icon: FaThLarge, href: '/dashboard' },
    { name: 'Bookings', icon: FaCalendarCheck, href: '/dashboard/bookings' },
    { name: 'Calendar', icon: FaCalendarAlt, href: '/dashboard/calendar' },
    { name: 'Analytics', icon: FaChartPie, href: '/dashboard/analytics' },
    { name: 'Fleet', icon: FaCar, href: '/dashboard/fleet' },
    { name: 'Users', icon: FaUsers, href: '/dashboard/users' },
    { name: 'Vouchers', icon: FaTicketAlt, href: '/dashboard/vouchers' },
    { name: 'Settings', icon: FaCog, href: '/dashboard/settings' },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed inset-y-0 left-0 w-56 bg-primary text-white transition-all duration-300 z-30 hidden lg:flex flex-col shadow-2xl">
            {/* Logo Area */}
            <div className="flex items-center justify-center h-24 shrink-0">
                <div className="relative h-16 w-24 hover:scale-105 transition-transform duration-300 cursor-pointer">
                    <Image
                        src="/images/Vehix_Logo_white.png"
                        alt="VEHIX Admin"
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
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                ? 'bg-white/20 text-white font-semibold'
                                : 'text-white/80 hover:bg-white/10 hover:text-white'
                                }`}
                        >
                            <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-white/70'}`} />
                            <span className="text-sm tracking-wide">{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Logout Footer */}
            <div className="p-4 border-t border-white/10 shrink-0">
                <button className="flex items-center space-x-3 px-4 py-3 w-full text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
                    <FaSignOutAlt className="w-4 h-4" />
                    <span className="text-sm font-medium tracking-wide">Logout</span>
                </button>
            </div>
        </aside>
    );
}
