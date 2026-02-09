import Header from '../components/dashboard/Header';
import Sidebar from '../components/dashboard/Sidebar';
import RoleGuard from '../components/dashboard/RoleGuard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <RoleGuard allowedRoles={['admin', 'staff']}>
            <div className="min-h-screen bg-gray-50 flex font-sans">
                {/* Sidebar */}
                <Sidebar />

                {/* Main Content Wrapper */}
                <div className="flex-1 lg:ml-20 flex flex-col min-h-screen transition-all duration-300">
                    {/* Header */}
                    <Header />

                    {/* Page Content */}
                    <main className="flex-1 p-8 overflow-y-auto">
                        {children}
                    </main>
                </div>
            </div>
        </RoleGuard>
    );
}
