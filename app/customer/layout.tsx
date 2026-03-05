import Sidebar from '../components/customer/Sidebar';
import Header from '../components/customer/Header';
import RoleGuard from '../components/dashboard/RoleGuard';
import { CartProvider } from '../contexts/CartContext';

export default function CustomerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <RoleGuard allowedRoles={['customer']}>
            <CartProvider>
                <div className="min-h-screen bg-gray-50 flex font-sans">
                    {/* Sidebar */}
                    <Sidebar />

                    {/* Main Content Wrapper */}
                    <div className="flex-1 lg:ml-20 flex flex-col min-h-screen transition-all duration-300">
                        {/* Header */}
                        <Header />

                        {/* Page Content */}
                        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                            {children}
                        </main>
                    </div>
                </div>
            </CartProvider>
        </RoleGuard>
    );
}