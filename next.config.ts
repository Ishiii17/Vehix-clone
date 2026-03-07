import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseHostname = supabaseUrl ? new URL(supabaseUrl).hostname : '';

const nextConfig: NextConfig = {
  // Production-ready settings
  reactStrictMode: true,
  poweredByHeader: false,

  // Empty turbopack config to suppress warning when using --webpack flag
  turbopack: {},

  // Image optimization — restrict to Supabase storage domain only
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: 'https',
            hostname: supabaseHostname,
            pathname: '/storage/v1/object/public/**',
          },
        ]
      : [],
  },
};

export default nextConfig;
