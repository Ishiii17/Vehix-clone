'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthState, useAuthActions } from '../../contexts/AuthContext';
import { UserRole } from '../../types/auth';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  requiredModule?: string;
  fallbackUrl?: string;
}

export default function RoleGuard({
  children,
  allowedRoles,
  requiredModule,
  fallbackUrl = '/login',
}: RoleGuardProps) {
  const { user, isLoading } = useAuthState();
  const { hasRole, hasAccess } = useAuthActions();
  const router = useRouter();

  // Single source of truth: null = still loading, true = authorized, false = denied
  const isAuthorized = useMemo((): boolean | null => {
    if (isLoading) return null;
    if (!user) return false;
    if (allowedRoles && !hasRole(allowedRoles)) return false;
    if (requiredModule && !hasAccess(requiredModule)) return false;
    return true;
  }, [isLoading, user, allowedRoles, requiredModule, hasRole, hasAccess]);

  useEffect(() => {
    if (isAuthorized !== false) return;

    if (!user) {
      router.push(fallbackUrl);
      return;
    }
    if (allowedRoles && !hasRole(allowedRoles)) {
      if (user.role === 'customer') {
        router.push('/customer');
      } else if (user.role === 'staff') {
        router.push('/dashboard');
      } else {
        router.push('/unauthorized');
      }
      return;
    }
    router.push('/dashboard');
  }, [isAuthorized, user, allowedRoles, hasRole, fallbackUrl, router]);

  if (isAuthorized === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null;
  }

  return <>{children}</>;
}
