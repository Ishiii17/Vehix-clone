'use client';

import RoleGuard from '../../components/dashboard/RoleGuard';

export default function UsersPage() {
  return (
    <RoleGuard requiredModule="users">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-600 mt-2">Manage system users and permissions</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">User Management</h2>
          <p className="text-gray-600">
            This page is only accessible to <strong>Admin</strong> users.
          </p>
          <p className="text-gray-600 mt-2">
            Staff users cannot manage other users.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}
