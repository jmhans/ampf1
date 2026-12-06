import type { NextConfig } from "next";

// Served under the actfansports hub at /f1 (Next multi-zones): the hub's address rewrites
// /f1/* here. Login/logout live on the hub, not here — see @actfan/shared/paths.
const BASE_PATH = '/f1';

const nextConfig: NextConfig = {
  basePath: BASE_PATH,
  env: { NEXT_PUBLIC_BASE_PATH: BASE_PATH },
  transpilePackages: ['@actfan/shared'],
  experimental: {
    // Server actions are posted from the hub's address, not this app's own.
    serverActions: { allowedOrigins: ['actfansports.vercel.app', 'localhost:3000'] },
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.formula1.com',
      },
      {
        protocol: 'https',
        hostname: 'www.formula1.com',
      },
    ],
  },
};

export default nextConfig;
