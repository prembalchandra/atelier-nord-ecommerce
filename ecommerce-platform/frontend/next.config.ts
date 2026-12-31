import type { NextConfig } from 'next';

const strapiUrl = process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
let strapiHost = 'localhost';
let strapiPort = '1337';
let strapiProtocol: 'http' | 'https' = 'http';

try {
  const parsed = new URL(strapiUrl);
  strapiHost = parsed.hostname;
  strapiProtocol = parsed.protocol === 'https:' ? 'https' : 'http';
  strapiPort = parsed.port || '';
} catch {
  // Keep defaults when env var is malformed
}

const strapiRemotePattern = {
  protocol: strapiProtocol,
  hostname: strapiHost,
  ...(strapiPort ? { port: strapiPort } : {}),
  pathname: '/uploads/**',
};

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      strapiRemotePattern,
      {
        protocol: 'https',
        hostname: '**.onrender.com',
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '1337',
        pathname: '/uploads/**',
      },
    ],
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
};

export default nextConfig;
