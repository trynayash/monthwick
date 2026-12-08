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
      { source: '/(sponsors|work|tools|methodology|about)', headers: security },
      { source: '/compare/:path*', headers: security },
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/(css|js|admin)/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=300, must-revalidate' }] },
    ];
  },
};

export default config;
