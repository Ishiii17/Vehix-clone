'use client';

import RoleGuard from '../../components/dashboard/RoleGuard';
import { FaCog } from 'react-icons/fa';

export default function SettingsPage() {
    return (
        <RoleGuard requiredModule="settings">
            <div className="flex flex-col items-center justify-center h-96 text-center space-y-4">
                <div className="p-5 bg-gray-100 rounded-full">
                    <FaCog className="w-10 h-10 text-gray-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800">Settings</h2>
                <p className="text-gray-500 max-w-sm">
                    System settings and configuration options will be available here.
                </p>
            </div>
        </RoleGuard>
    );
}
