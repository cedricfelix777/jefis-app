import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Capacitor Deployment.
 * Fixed: Removed "headers" which are incompatible with "output: export".
 * Added: transpilePackages for lucide-react to prevent chunk loading errors on mobile.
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
  transpilePackages: [
    'lucide-react', 
    '@livekit/components-react', 
    '@livekit/components-styles',
    'framer-motion'
  ],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of icon elements to prevent orphan vendor chunks
    optimizePackageImports: ['lucide-react'],
  },
};

export default withNextIntl(nextConfig);
