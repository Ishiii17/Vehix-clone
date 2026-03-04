import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';

// createBrowserClient stores the session in cookies (in addition to localStorage),
// which allows the Next.js middleware to read it server-side without an extra round-trip.
export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
