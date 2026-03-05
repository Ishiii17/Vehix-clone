export type UserRole = 'admin' | 'staff' | 'customer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthStateContextType {
  user: User | null;
  isLoading: boolean;
}

export interface AuthActionsContextType {
  login: (email: string, password: string) => Promise<User | null>;
  signUp: (email: string, password: string, userData: Record<string, string>) => Promise<void>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
  hasAccess: (module: string) => boolean;
}

export interface AuthContextType extends AuthStateContextType, AuthActionsContextType {}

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
    'bookings',
    'feedback',
  ],
};
