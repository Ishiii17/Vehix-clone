'use client';

import RoleGuard from '../../components/dashboard/RoleGuard';

export default function AnalyticsPage() {
  return (
    <RoleGuard requiredModule="analytics">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-2">View detailed analytics and reports</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Analytics Dashboard</h2>
          <p className="text-gray-600">
            This page is only accessible to <strong>Admin</strong> users.
          </p>
          <p className="text-gray-600 mt-2">
            Staff users will not see this in their sidebar and will be redirected if they try to access it.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}
