import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Expert-grade setup for Static Export and Capacitor Deployment.
 * Forces direct bundling of vendor packages to prevent missing chunks in APK.
 */

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // 1. Capacitor Mobilization: Enable static export node
  output: 'export',
  
  // 2. Image Protocol: Static exports require unoptimized images
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ],
  },

  // 3. Navigation Stability: Trailing slashes ensure consistent asset resolution in webviews
  trailingSlash: true,

  // 4. Expert Module Optimization: Resolve 'vendor-chunks' and 'Module not found' errors
  // Forces the compiler to transpile and bundle these packages directly into the main app scripts.
  transpilePackages: [
    'lucide-react', 
    '@livekit/components-react', 
    '@livekit/components-styles'
  ],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of icon elements to prevent orphan vendor chunks
    optimizePackageImports: ['lucide-react'],
  },
  
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
