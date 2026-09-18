import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: 'export',
  
  images: {
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ],
  },

  trailingSlash: true,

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
    optimizePackageImports: [
      'lucide-react', 
      'framer-motion', 
      '@livekit/components-react',
      'recharts'
    ],
  },

  webpack: (config, { isServer }) => {
    // 1. Stable Chunk Hashing Protocol
    config.optimization = {
      ...config.optimization,
      moduleIds: 'deterministic',
      chunkIds: 'deterministic',
    };

    // 2. Browser-Only Fallback Node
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
