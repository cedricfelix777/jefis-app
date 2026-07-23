
import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Build Resilience.
 * HARDENED: Diagnostic resolution check for critical CSS nodes.
 */

const withNextIntl = createNextIntlPlugin();

// Pre-build Resolution Check: Non-fatal diagnostic node
try {
  require.resolve('@livekit/components-styles');
} catch (e) {
  console.warn('⚠️ Ecosystem Build Warning: @livekit/components-styles node not found in root resolution map. Ensure dependencies are synced.');
}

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

  // 4. Module Optimization: Resolve package resolution errors for ESM components
  transpilePackages: [
    'lucide-react',
    '@livekit/components-react', 
    '@livekit/components-styles'
  ],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of heavy nodes to prevent orphan vendor chunks in static export
    optimizePackageImports: [
      'lucide-react', 
      'framer-motion', 
      '@livekit/components-react',
      'recharts'
    ],
  },
};

export default withNextIntl(nextConfig);
