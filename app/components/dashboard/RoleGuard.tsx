'use client';

import { useEffect } from 'react';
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

  useEffect(() => {
    if (isLoading) return;

    // Not logged in
    if (!user) {
      router.push(fallbackUrl);
      return;
    }

    // Check role-based access
    if (allowedRoles && !hasRole(allowedRoles)) {
      // Redirect based on user role
      if (user.role === 'customer') {
        router.push('/customer');
      } else if (user.role === 'staff') {
        router.push('/dashboard');
      } else {
        router.push('/unauthorized');
      }
      return;
    }

    // Check module-based access
    if (requiredModule && !hasAccess(requiredModule)) {
      router.push('/dashboard');
      return;
    }
  }, [user, isLoading, allowedRoles, requiredModule, hasRole, hasAccess, router, fallbackUrl]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authorized
  if (!user) {
    return null;
  }

  // Check permissions
  if (allowedRoles && !hasRole(allowedRoles)) {
    return null;
  }

  if (requiredModule && !hasAccess(requiredModule)) {
    return null;
  }

  return <>{children}</>;
}
