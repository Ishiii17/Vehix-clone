'use client';

import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import Footer from './Footer';

export default function ClientLayoutWrapper({
    children
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname();
    // Check if the current path is an admin route
    // We check for '/admin' but also need to consider if it's the exact root admin page or subpages
    const isAdmin = pathname?.startsWith('/admin');

    return (
        <div className="flex flex-col min-h-screen">
            {/* Only show public Navbar if not in admin */}
            {!isAdmin && <Navbar />}

            <main className="flex-grow">
                {children}
            </main>

            {/* Only show public Footer if not in admin */}
            {!isAdmin && <Footer />}
        </div>
    );
}
