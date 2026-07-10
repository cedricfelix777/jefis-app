import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

/**
 * @fileOverview Hardened Next.js Configuration for Jefis.
 * Optimized for Static Export and Capacitor Deployment.
 * Forces direct bundling of lucide-react to prevent missing vendor chunks in APK.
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

  // 4. Module Optimization: Resolve 'Cannot find module ./vendor-chunks/lucide-react.js'
  // and 'Module not found: @livekit/components-styles/dist/index.css'
  transpilePackages: ['lucide-react', '@livekit/components-react', '@livekit/components-styles'],

  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },

  experimental: {
    // Force internal bundling of icon elements to prevent orphan chunks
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
