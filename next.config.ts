import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Build Resilience.
 * HARDENED: Transpilation active for heavy UI/Media nodes to prevent chunk resolution failure.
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

  // 3. Navigation Stability: Trailing slashes ensure consistent asset resolution
  trailingSlash: true,

  // 4. Module Resilience: Explicitly transpile heavy nodes to prevent orphan chunks
  transpilePackages: [
    'lucide-react',
    'framer-motion',
    '@livekit/components-react',
    '@livekit/components-styles',
    'recharts',
    'fuse.js',
    'date-fns'
  ],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of heavy nodes
    optimizePackageImports: [
      'lucide-react', 
      'framer-motion', 
      '@livekit/components-react',
      'recharts'
    ],
  },
};

export default withNextIntl(nextConfig);
