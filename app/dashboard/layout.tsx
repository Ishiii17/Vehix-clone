import Header from '../components/dashboard/Header';
import Sidebar from '../components/dashboard/Sidebar';
export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50 flex font-sans">
            {/* Sidebar */}
            <Sidebar />

            {/* Main Content Wrapper */}
            <div className="flex-1 lg:ml-56 flex flex-col min-h-screen transition-all duration-300">
                {/* Header */}
                <Header />

                {/* Page Content */}
                <main className="flex-1 p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
