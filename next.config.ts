import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  serverExternalPackages: ['@node-rs/argon2'],
  async redirects() {
    // DSA now lives inside the Concepts tab; keep old links working.
    return [
      { source: '/dsa', destination: '/concepts/dsa', permanent: true },
      { source: '/dsa/:id', destination: '/concepts/dsa/:id', permanent: true },
      // Questions tab dropped for now: interview questions show inside concept pages ("Think like a candidate" box).
      { source: '/questions', destination: '/think', permanent: false },
      { source: '/questions/:domain', destination: '/concepts/:domain', permanent: false },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache, no-store, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

export default config;
