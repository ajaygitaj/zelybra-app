import type { NextConfig } from 'next';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';

const nextConfig: NextConfig = {
  devIndicators: false,

  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', 'zelybra.com', '*.zelybra.com'],
    },
  },

  images: {
    // Use Cloudflare's image optimization service in production
    loader: process.env.NODE_ENV === 'production' ? 'custom' : 'default',
    loaderFile: process.env.NODE_ENV === 'production' ? './lib/cloudflare-image-loader.ts' : undefined,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pub-c7c807956bed4df3b4ecad5b2b554877.r2.dev',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
    ],
  },

  // Proxy auth requests through the same domain to avoid cross-domain cookie issues.
  // [REMOVED: The external cloud run backend on 8080 is deprecated. Zelybra now uses internal better-auth next.js API routes.]
};

export default nextConfig;
