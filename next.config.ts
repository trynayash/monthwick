import type { NextConfig } from 'next';

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Content Security Policy for the Next.js pages (the Hono pages send their own, stricter one). Scripts come
  // only from this site; inline scripts stay allowed because Next.js streams its page data inline. Images may
  // also come from the five launch-directory badges in the footer. `next dev` needs eval, so dev is left out.
  ...(process.env.NODE_ENV === 'production' ? [{
    key: 'Content-Security-Policy',
    value: [
      "default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https://statics.startupbase.io https://greateststartups.com https://startupfa.me https://another.directory https://neeed.directory",
      "font-src 'self'", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'", 'upgrade-insecure-requests',
    ].join('; '),
  }] : []),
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
      { source: '/(sponsors|work|tools|methodology|about|stats|guides|privacy|terms)', headers: security },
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
