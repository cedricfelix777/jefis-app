
import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js 15 Configuration for Jefis.
 * Optimized for Static Export and Build Resilience.
 * CRITICAL: Includes Webpack fallback node to ignore Node.js built-ins and "node:" prefixed modules.
 */

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // 1. Capacitor Mobilization: Enable static export node
  output: 'export',
  
  // 2. Image Protocol: Static exports require unoptimized images to prevent build freezes
  // and resolve external picsum/storage URLs without a server proxy.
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
    'date-fns',
    'genkit',
    '@genkit-ai/google-genai',
    '@genkit-ai/next',
    '@genkit-ai/core',
    '@google/generative-ai'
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

  // 5. ECOSYSTEM BUILD GUARD: Handle Node.js module resolution for client bundles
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
        // Hardened: Explicitly ignore "node:" prefixed schemes used by modern server SDKs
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
