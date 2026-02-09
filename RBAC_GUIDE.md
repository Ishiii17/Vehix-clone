# Role-Based Access Control (RBAC) Implementation Guide

## Overview

This application implements a comprehensive role-based access control system with three user types:

### User Roles

1. **Admin** - Full access to all modules
2. **Staff** - Limited access to specific modules
3. **Customer** - Access to customer portal only

## File Structure

```
app/
├── types/
│   └── auth.ts                    # Type definitions and permissions
├── contexts/
│   └── AuthContext.tsx            # Authentication context provider
├── components/
│   ├── ClientLayoutWrapper.tsx    # Root wrapper with AuthProvider
│   └── dashboard/
│       ├── RoleGuard.tsx          # Route protection component
│       ├── Sidebar.tsx            # Role-filtered navigation
│       └── Header.tsx
├── dashboard/                     # Admin & Staff area
│   ├── layout.tsx                 # Protected with RoleGuard
│   ├── page.tsx                   # Dashboard home
│   ├── bookings/                  # ✅ Admin & Staff
│   ├── calendar/                  # ✅ Admin & Staff
│   ├── fleet/                     # ✅ Admin & Staff
│   ├── analytics/                 # ❌ Admin only
│   ├── users/                     # ❌ Admin only
│   ├── vouchers/                  # ❌ Admin only
│   └── settings/                  # ❌ Admin only
├── customer/                      # Customer portal
└── login/
    └── page.tsx                   # Login page
```

## Module Permissions

### Admin Access

- ✅ Dashboard
- ✅ Bookings
- ✅ Calendar
- ✅ Analytics
- ✅ Fleet
- ✅ Users
- ✅ Vouchers
- ✅ Settings

### Staff Access

- ✅ Dashboard
- ✅ Bookings
- ✅ Calendar
- ✅ Fleet
- ❌ Analytics
- ❌ Users
- ❌ Vouchers
- ❌ Settings

### Customer Access

- ✅ Profile
- ✅ My Bookings
- ✅ Browse Cars

## How It Works

### 1. Authentication Context (`app/contexts/AuthContext.tsx`)

Provides authentication state and methods throughout the app:

```tsx
const { user, login, logout, hasRole, hasAccess } = useAuth();
```

**Methods:**

- `login(email, password)` - Authenticate user
- `logout()` - Clear user session
- `hasRole(roles)` - Check if user has specific role
- `hasAccess(module)` - Check if user can access module

### 2. Role Guard Component (`app/components/dashboard/RoleGuard.tsx`)

Protects routes based on roles and modules:

```tsx
// Protect entire dashboard (admin & staff only)
<RoleGuard allowedRoles={['admin', 'staff']}>
  {children}
</RoleGuard>

// Protect specific module (check permissions)
<RoleGuard requiredModule="analytics">
  {children}
</RoleGuard>
```

### 3. Permission Configuration (`app/types/auth.ts`)

Define module access per role:

```tsx
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    "dashboard",
    "bookings",
    "calendar",
    "analytics",
    "fleet",
    "users",
    "vouchers",
    "settings",
  ],
  staff: ["dashboard", "bookings", "calendar", "fleet"],
  customer: ["profile", "my-bookings", "browse-cars"],
};
```

### 4. Dynamic Sidebar (`app/components/dashboard/Sidebar.tsx`)

Automatically filters menu items based on user permissions:

```tsx
const visibleMenuItems = useMemo(() => {
  if (!user) return [];
  return menuItems.filter((item) => hasAccess(item.module));
}, [user, hasAccess]);
```

## Usage Examples

### Protecting a Page

```tsx
"use client";

import RoleGuard from "../../components/dashboard/RoleGuard";

export default function AnalyticsPage() {
  return (
    <RoleGuard requiredModule="analytics">
      <div>
        {/* Page content - only accessible to users with 'analytics' permission */}
      </div>
    </RoleGuard>
  );
}
```

### Checking Permissions in Components

```tsx
"use client";

import { useAuth } from "../contexts/AuthContext";

export function MyComponent() {
  const { user, hasAccess, hasRole } = useAuth();

  return (
    <div>
      {hasRole(["admin"]) && <button>Admin Only Button</button>}

      {hasAccess("users") && <div>User Management Section</div>}

      <p>Welcome, {user?.name}!</p>
    </div>
  );
}
```

### Adding a New Module

1. **Add to permissions** (`app/types/auth.ts`):

```tsx
export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [..., 'new-module'],
  staff: [...], // Add here if staff should access
  customer: [],
};
```

2. **Add to sidebar** (`app/components/dashboard/Sidebar.tsx`):

```tsx
const menuItems = [
  // ...
  {
    name: "New Module",
    icon: FaIcon,
    href: "/dashboard/new-module",
    module: "new-module",
  },
];
```

3. **Create protected page** (`app/dashboard/new-module/page.tsx`):

```tsx
"use client";

import RoleGuard from "../../components/dashboard/RoleGuard";

export default function NewModulePage() {
  return (
    <RoleGuard requiredModule="new-module">
      <div>New Module Content</div>
    </RoleGuard>
  );
}
```

## Testing

### Quick Login (Development)

The login page includes quick login buttons for testing:

1. **Admin Login**: `admin@vehix.com` / `password123`
   - Full access to all modules
2. **Staff Login**: `staff@vehix.com` / `password123`
   - Limited to: Dashboard, Bookings, Calendar, Fleet
3. **Customer Login**: `customer@vehix.com` / `password123`
   - Access to customer portal

### Testing Access Control

1. Login as **Staff**
2. Notice sidebar only shows: Dashboard, Bookings, Calendar, Fleet
3. Try accessing `/dashboard/analytics` directly
4. You'll be redirected to `/dashboard`

## Security Notes

⚠️ **Current Implementation is for Development Only**

The current authentication is **mock-based** and stores user data in `localStorage`. For production:

1. **Replace mock login** with real API authentication
2. **Use HTTP-only cookies** instead of localStorage
3. **Implement JWT tokens** with refresh mechanism
4. **Add server-side route protection** (middleware)
5. **Validate permissions on backend** for all API calls

## Next Steps

### For Production:

1. **Integrate with Backend API**
   - Replace mock login in `AuthContext.tsx`
   - Add token management
   - Implement refresh token logic

2. **Add Middleware Protection**
   - Create `middleware.ts` for server-side route protection
   - Validate tokens on each request

3. **Enhance Security**
   - Add CSRF protection
   - Implement rate limiting
   - Add session timeout
   - Enable 2FA for admin users

4. **Add Audit Logging**
   - Track user actions
   - Log permission changes
   - Monitor failed login attempts

## Troubleshooting

### "useAuth must be used within an AuthProvider"

- Ensure `AuthProvider` wraps your app in `ClientLayoutWrapper.tsx`

### User gets redirected after login

- Check `ROLE_PERMISSIONS` in `app/types/auth.ts`
- Verify module names match between sidebar and permissions

### Sidebar shows wrong items

- Clear localStorage and re-login
- Check `visibleMenuItems` filtering logic in `Sidebar.tsx`
