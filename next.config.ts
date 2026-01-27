import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Production-ready settings
  reactStrictMode: true,
  poweredByHeader: false,

  // Empty turbopack config to suppress warning when using --webpack flag
  turbopack: {},

  // Image optimization
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
