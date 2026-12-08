import type { NextConfig } from 'next';

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
];

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Native and Node-only packages used by the API stay outside the bundle.
  serverExternalPackages: ['@resvg/resvg-js', '@libsql/client', 'libsql', 'nodemailer'],
  // The API reads these files from disk at run time (app shell, fonts for share images, agent facts).
  outputFileTracingIncludes: {
    '/*': ['./web/**/*', './server/fonts/**/*', './agent/facts.md', './agent/prompts/**/*'],
  },
  outputFileTracingExcludes: {
    '/*': ['./marketing/**/*', './docs/**/*', './test/**/*', './data/**/*', './public/**/*'],
  },
  async headers() {
    return [
      { source: '/', headers: security },
      { source: '/(sponsors|work|tools|methodology|about|stats|guides)', headers: security },
      { source: '/guides/:path*', headers: security },
      { source: '/compare/:path*', headers: security },
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/(css|js)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' }] },
      // The admin's own files can be cached briefly; its API answers (leads, subscriber emails) never.
      { source: '/admin/:file((?!api/).*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' }] },
      { source: '/admin/api/:path*', headers: [{ key: 'Cache-Control', value: 'private, no-store' }] },
    ];
  },
};

export default config;
