'use client';

import { usePathname } from 'next/navigation';
import { FaBell, FaUserCircle } from 'react-icons/fa';

export default function CustomerHeader() {
    const pathname = usePathname();

    // Deduce title from pathname
    const getPageTitle = (path: string) => {
        if (path === '/customer') return 'Overview';
        const segment = path.split('/')[2];
        if (!segment) return 'Overview';

        // Handle multi-word segments or specific overrides
        if (segment === 'booking') return 'My Bookings';
        if (segment === 'cars') return 'Browse Cars';

        return segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    const title = getPageTitle(pathname);

    return (
        <header className="h-20 bg-white flex items-center justify-between px-8 sticky top-0 z-12">
            {/* Page Title */}
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
                {title}
            </h1>

            {/* Right Actions */}
            <div className="flex items-center space-x-6">

                {/* Notifications */}
                <button className="relative p-2 text-gray-500 hover:text-primary transition-colors rounded-full hover:bg-gray-100">
                    <FaBell className="w-6 h-6" />
                    <span className="absolute top-1.5 right-2 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                </button>

                {/* Profile */}
                <div className="flex items-center space-x-3 pl-6 border-l border-gray-200">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-gray-900">John Doe</p>
                        <p className="text-xs text-gray-500">Customer</p>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600 transition-colors">
                        <FaUserCircle className="w-10 h-10" />
                    </button>
                </div>
            </div>
        </header>
    );
}