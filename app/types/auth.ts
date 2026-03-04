export type UserRole = 'admin' | 'staff' | 'customer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  signUp: (email: string, password: string, userData: any) => Promise<void>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  hasAccess: (module: string) => boolean;
}

// Define which modules each role can access
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    'dashboard',
    'bookings',
    'calendar',
    'analytics',
    'fleet',
    'users',
    'vouchers',
    'vouchers',
    'settings',
    'system-logs',
  ],
  staff: [
    'dashboard',
    'bookings',
    'calendar',
    'fleet',
  ],
  customer: [
    'dashboard',
    'profile',
    'calendar',
    'my-bookings',
    'browse-cars',
    'feedback',
  ],
};
