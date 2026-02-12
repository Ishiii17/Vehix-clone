'use client';

import RoleGuard from '../../components/dashboard/RoleGuard';

export default function SystemLogsPage() {
  return (
    <RoleGuard requiredModule="system-logs">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">System Logs Page</h1>
      </div>
    </RoleGuard>
  );
}
