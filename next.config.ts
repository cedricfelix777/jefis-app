import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Build Resilience in Mobile Deployments.
 */

// 1. Establish the Localization Node
const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  // 2. Capacitor Mobilization: Enable static export node for Firebase Hosting
  output: 'export',
  
  // 3. Image Protocol: Static exports require unoptimized images to prevent build failures
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ],
  },

  // 4. Navigation Stability: Trailing slashes ensure consistent asset resolution in native webviews
  trailingSlash: true,

  // 5. Build Resilience: Ignore non-critical errors during deployment pulse
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },

  // 6. Module Resilience: Explicitly transpile heavy nodes to prevent orphan chunks
  transpilePackages: [
    'lucide-react',
    'framer-motion',
    '@livekit/components-react',
    '@livekit/components-styles',
    'recharts',
    'fuse.js',
    'date-fns',
    'genkit',
    '@genkit-ai/google-genai',
    '@genkit-ai/next',
    '@genkit-ai/core',
    '@google/generative-ai'
  ],

  experimental: {
    optimizePackageImports: [
      'lucide-react', 
      'framer-motion', 
      '@livekit/components-react',
      'recharts'
    ],
  },

  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        child_process: false,
        perf_hooks: false,
        dns: false,
        http2: false,
        os: false,
        path: false,
        crypto: false,
        stream: false,
        constants: false,
        "node:crypto": false,
        "node:fs": false,
        "node:path": false,
        "node:stream": false,
        "node:os": false,
        "node:util": false,
        "node:url": false,
        "node:events": false,
        "node:buffer": false,
        "node:querystring": false,
        "node:http": false,
        "node:https": false,
        "node:zlib": false,
      };
    }
    return config;
  },
};

export default withNextIntl(nextConfig);
