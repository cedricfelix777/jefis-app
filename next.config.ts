import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Capacitor Deployment.
 * Fixed: Removed "headers" block as it conflicts with "output: export".
 * Fixed: Added transpilation for icon and style libraries to resolve 'vendor-chunks' errors.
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

  // 4. Module Optimization: Resolve 'vendor-chunks' and 'Module not found' errors
  // This forces the compiler to bundle these packages directly rather than creating standalone chunks.
  transpilePackages: [
    'lucide-react', 
    '@livekit/components-react', 
    '@livekit/components-styles',
    'framer-motion'
  ],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of icon elements to prevent orphan vendor chunks in static export
    optimizePackageImports: ['lucide-react'],
  },
};

export default withNextIntl(nextConfig);
