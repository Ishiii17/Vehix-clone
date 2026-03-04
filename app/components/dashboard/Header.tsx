'use client';

import { useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { FaBell, FaUserCircle, FaBars } from 'react-icons/fa';
import { useAuthState } from '../../contexts/AuthContext';

function getPageTitle(path: string): string {
    if (path === '/dashboard') return 'Dashboard';
    const segment = path.split('/')[2];
    if (!segment) return 'Dashboard';
    return segment.charAt(0).toUpperCase() + segment.slice(1);
}

export default function AdminHeader({ onMenuOpen }: { onMenuOpen?: () => void }) {
    const pathname = usePathname();
    const title = useMemo(() => getPageTitle(pathname), [pathname]);
    const { user } = useAuthState();

    const displayName = user?.name || 'User';
    const displayRole = user?.role
        ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
        : 'Staff';

    return (
        <header className="h-20 bg-white flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20 border-b border-gray-100">
            {/* Left: hamburger (mobile) + page title */}
            <div className="flex items-center gap-3">
                <button
                    onClick={onMenuOpen}
                    className="lg:hidden p-2 text-gray-500 hover:text-primary rounded-lg hover:bg-gray-100 transition-colors"
                    aria-label="Open menu"
                >
                    <FaBars className="w-5 h-5" />
                </button>
                <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                    {title}
                </h1>
            </div>

            {/* Right Actions */}
            <div className="flex items-center space-x-6">

                {/* Notifications */}
                <button className="relative p-2 text-gray-500 hover:text-primary transition-colors rounded-full hover:bg-gray-100">
                    <FaBell className="w-6 h-6" />
                </button>

                {/* Profile */}
                <div className="flex items-center space-x-3 pl-6 border-l border-gray-200">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-gray-900">{displayName}</p>
                        <p className="text-xs text-gray-500">{displayRole}</p>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                        <FaUserCircle className="w-10 h-10" />
                    </button>
                </div>
            </div>
        </header>
    );
}
