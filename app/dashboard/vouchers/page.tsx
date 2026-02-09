'use client';

import RoleGuard from '../../components/dashboard/RoleGuard';

export default function VouchersPage() {
  return (
    <RoleGuard requiredModule="vouchers">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vouchers</h1>
          <p className="text-gray-600 mt-2">Manage promotional vouchers and discounts</p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Voucher Management</h2>
          <p className="text-gray-600">
            This page is only accessible to <strong>Admin</strong> users.
          </p>
          <p className="text-gray-600 mt-2">
            Staff users cannot create or manage vouchers.
          </p>
        </div>
      </div>
    </RoleGuard>
  );
}
