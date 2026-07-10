import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js Configuration for Jefis.
 * Optimized for Static Export and Capacitor Deployment.
 */

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // 1. Capacitor Mobilization: Enable static export node
  output: 'export',
  
  // 2. Image Protocol: Static exports require unoptimized images (no runtime server)
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'https', hostname: '**.googleapis.com' },
      { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'assets.mixkit.co' },
      { protocol: 'https', hostname: '**.firebaseapp.com', pathname: '/**' }
    ],
  },

  // 3. Navigation Stability: Trailing slashes ensure consistent asset resolution in webviews
  trailingSlash: true,

  // 4. Module Optimization: Force transpilation of lucide-react to resolve vendor-chunk errors
  // This prevents 'Cannot find module ./vendor-chunks/lucide-react.js' during static build.
  transpilePackages: ['lucide-react'],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  // NEXTJS 15 FIX: Force internal bundling of icon elements
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  
  // High-Fidelity Security & CORS Headers
  async headers() {
    // Note: headers are ignored in 'export' mode, but kept for future hybrid/hosting reference
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
