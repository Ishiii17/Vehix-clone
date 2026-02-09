# VEHIX RBAC - Quick Reference

## File Structure Summary

```
app/
├── types/auth.ts                  ← Role definitions & permissions
├── contexts/AuthContext.tsx       ← Auth state management
├── components/
│   ├── ClientLayoutWrapper.tsx    ← Wraps app with AuthProvider
│   └── dashboard/
│       ├── RoleGuard.tsx          ← Route protection
│       └── Sidebar.tsx            ← Auto-filtered navigation
├── dashboard/                     ← Admin & Staff area
│   ├── layout.tsx                 ← Protected with RoleGuard
│   ├── bookings/                  ← Staff ✅
│   ├── calendar/                  ← Staff ✅
│   ├── fleet/                     ← Staff ✅
│   ├── analytics/                 ← Admin only ❌
│   ├── users/                     ← Admin only ❌
│   ├── vouchers/                  ← Admin only ❌
│   └── settings/                  ← Admin only ❌
├── customer/                      ← Customer portal
└── login/page.tsx                 ← Login page
```

## Access Matrix

| Module    | Admin | Staff | Customer |
| --------- | ----- | ----- | -------- |
| Dashboard | ✅    | ✅    | ❌       |
| Bookings  | ✅    | ✅    | ❌       |
| Calendar  | ✅    | ✅    | ❌       |
| Fleet     | ✅    | ✅    | ❌       |
| Analytics | ✅    | ❌    | ❌       |
| Users     | ✅    | ❌    | ❌       |
| Vouchers  | ✅    | ❌    | ❌       |
| Settings  | ✅    | ❌    | ❌       |

## Test Credentials

- **Admin**: admin@vehix.com / password123
- **Staff**: staff@vehix.com / password123
- **Customer**: customer@vehix.com / password123

## How to Add a New Module

### 1. Add Permission (app/types/auth.ts)

```typescript
export const ROLE_PERMISSIONS = {
  admin: [...existing, "new-module"],
  staff: [...existing], // Add if staff needs access
  customer: [],
};
```

### 2. Add to Sidebar (app/components/dashboard/Sidebar.tsx)

```typescript
const menuItems = [
  // ...existing items
  {
    name: "New Module",
    icon: FaIcon,
    href: "/dashboard/new-module",
    module: "new-module",
  },
];
```

### 3. Create Page (app/dashboard/new-module/page.tsx)

```typescript
'use client';
import RoleGuard from '../../components/dashboard/RoleGuard';

export default function NewModulePage() {
  return (
    <RoleGuard requiredModule="new-module">
      <div>Content here</div>
    </RoleGuard>
  );
}
```

## Key Components

### useAuth Hook

```typescript
const { user, login, logout, hasRole, hasAccess } = useAuth();

// Check role
if (hasRole(["admin"])) {
  /* ... */
}

// Check module access
if (hasAccess("analytics")) {
  /* ... */
}
```

### RoleGuard Component

```typescript
// Protect by role
<RoleGuard allowedRoles={['admin', 'staff']}>
  {children}
</RoleGuard>

// Protect by module
<RoleGuard requiredModule="analytics">
  {children}
</RoleGuard>
```

## What Happens When...

### Staff tries to access /dashboard/analytics

1. RoleGuard checks `hasAccess('analytics')`
2. Returns false (staff doesn't have analytics permission)
3. Redirects to `/dashboard`

### Staff logs in

1. Sidebar filters menuItems
2. Only shows: Dashboard, Bookings, Calendar, Fleet
3. Analytics, Users, Vouchers, Settings are hidden

### Admin logs in

1. Sidebar shows all 8 modules
2. Full access to everything

## Implementation Flow

```
User Login
    ↓
AuthContext stores user + role
    ↓
RoleGuard checks permissions
    ↓
Sidebar filters menu items
    ↓
User sees only allowed modules
```
