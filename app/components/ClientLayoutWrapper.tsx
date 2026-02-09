'use client';

import { usePathname } from 'next/navigation';
import Navbar from './public/Navbar';
import Footer from './public/Footer';
import { AuthProvider } from '../contexts/AuthContext';

export default function ClientLayoutWrapper({
    children
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname();
    // Check if the current path is a dashboard or customer route
    const isDashboard = pathname?.startsWith('/dashboard');
    const isCustomer = pathname?.startsWith('/customer');

    const shouldShowGlobalNav = !isDashboard && !isCustomer;

    return (
        <AuthProvider>
            <div className="flex flex-col min-h-screen">
                {/* Only show public Navbar if not in dashboard or customer portal */}
                {shouldShowGlobalNav && <Navbar />}

                <main className="flex-grow">
                    {children}
                </main>

                {/* Only show public Footer if not in dashboard or customer portal */}
                {shouldShowGlobalNav && <Footer />}
            </div>
        </AuthProvider>
    );
}