# Vehix Frontend

Car rental booking and fleet management web app for **Queen Rent A Car Cebu**.

Built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Supabase**.

## Setup

```bash
npm install
cp .env.example .env   # add your Supabase credentials
npm run dev             # http://localhost:3000
```

## Scripts

| Command         | Description        |
| --------------- | ------------------ |
| `npm run dev`   | Start dev server   |
| `npm run build` | Production build   |
| `npm run start` | Serve production   |
| `npm run lint`  | Run ESLint         |

## Environment Variables

| Variable                        | Description          |
| ------------------------------- | -------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key    |

## App Structure

- **Public** (`/`, `/login`, `/signUp`) — landing pages with Navbar + Footer
- **Dashboard** (`/dashboard/*`) — admin/staff area with Sidebar + Header
- **Customer** (`/customer/*`) — customer portal with Sidebar + Header

## Auth & Roles

Three roles: `admin`, `staff`, `customer`. Routes are protected via the `RoleGuard` component. Permissions are configured in `app/types/auth.ts`.
