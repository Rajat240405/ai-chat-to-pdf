import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  serverExternalPackages: ['puppeteer', '@sparticuz/chromium-min', 'puppeteer-core'],

  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals = config.externals || [];
      if (Array.isArray(config.externals)) {
        config.externals.push('puppeteer', 'puppeteer-core', '@sparticuz/chromium-min');
      }
    }
    return config;
  },

  // Set an empty turbopack config to silence the error as suggested by Next.js
  // Add an explicit empty turbopack config to avoid the Turbopack/Webpack conflict.
  turbopack: {},
  // Keep experimental block available for other flags.
  experimental: {},

  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.openai.com' },
      { protocol: 'https', hostname: '**.anthropic.com' },
      { protocol: 'https', hostname: '**.googleapis.com' },
      { protocol: 'https', hostname: '**.googleusercontent.com' },
      { protocol: 'https', hostname: '**.claude.ai' },
    ],
  },

  reactStrictMode: true,
};

export default nextConfig;
