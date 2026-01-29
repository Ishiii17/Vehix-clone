'use client';

import { usePathname } from 'next/navigation';
import Navbar from './public/Navbar';
import Footer from './public/Footer';

export default function ClientLayoutWrapper({
    children
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname();
    // Check if the current path is a dashboard route
    // We check for '/dashboard' but also need to consider if it's the exact root dashboard page or subpages
    const isDashboard = pathname?.startsWith('/dashboard');

    return (
        <div className="flex flex-col min-h-screen">
            {/* Only show public Navbar if not in dashboard */}
            {!isDashboard && <Navbar />}

            <main className="flex-grow">
                {children}
            </main>

            {/* Only show public Footer if not in dashboard */}
            {!isDashboard && <Footer />}
        </div>
    );
}
