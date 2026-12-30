import type { NextConfig } from 'next';
const config: NextConfig = {
  poweredByHeader: false,
  experimental: {
    // Keep local dev running: the upgrade CLI uses a separate npm cache where
    // Windows Application Control can block its downloaded native SWC binary.
    agentUpgrade: process.env.NODE_ENV === 'development' ? false : 'security',
  },
  async redirects() {
    // Send visitors and search engines from the default Vercel address to the real domain,
    // so Google indexes one copy of the site.
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'cars-service-application-main.vercel.app' }],
        destination: 'https://www.luxurycarshyd.in/:path*',
        permanent: true,
      },
      // Earlier addresses that Google has already crawled: an old spelling of the area, and
      // two cars whose addresses did not match the car (an Audi A6 and an XUV 700).
      ...[
        ['/locations/khairathabad', '/locations/khairatabad'],
        ['/cars/bmw-x5', '/cars/audi-a6'],
        ['/cars/mahindra-xuv-500', '/cars/mahindra-xuv-700'],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          ...(process.env.NODE_ENV === 'production' &&
          process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://')
            ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]
            : []),
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
          },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/api/auth/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
      {
        source: '/api/admin/:path*',
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      },
    ];
  },
};
export default config;
