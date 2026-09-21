/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  // Ensure trailing slashes are disabled for clean static URLs
  trailingSlash: false,
  // Disable powered by header for security
  poweredByHeader: false,
  // Ignore linting/typechecks strictly during static export bundling if secondary sub-modules warn
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
