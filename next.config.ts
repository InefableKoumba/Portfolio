import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/mybgr',
        destination: 'https://play.google.com/store/apps/details?id=com.franzer.mybgr',
        permanent: false,
      },
      {
        source: '/:lang(fr|en)/mybgr',
        destination: 'https://play.google.com/store/apps/details?id=com.franzer.mybgr',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
