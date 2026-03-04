'use client';

import { Suspense, useState } from 'react';
import Header from '../components/dashboard/Header';
import Sidebar from '../components/dashboard/Sidebar';
import RoleGuard from '../components/dashboard/RoleGuard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    return (
        <RoleGuard allowedRoles={['admin', 'staff']}>
            <div className="min-h-screen bg-gray-50 flex font-sans">
                {/* Sidebar */}
                <Sidebar
                    isMobileOpen={isMobileOpen}
                    onClose={() => setIsMobileOpen(false)}
                />

                {/* Main Content Wrapper */}
                <div className="flex-1 lg:ml-20 flex flex-col min-h-screen transition-all duration-300">
                    {/* Header */}
                    <Header onMenuOpen={() => setIsMobileOpen(true)} />

                    {/* Page Content */}
                    <main className="flex-1 p-8 overflow-y-auto">
                        <Suspense fallback={
                            <div className="flex items-center justify-center h-64">
                                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
                            </div>
                        }>
                            {children}
                        </Suspense>
                    </main>
                </div>
            </div>
        </RoleGuard>
    );
}
