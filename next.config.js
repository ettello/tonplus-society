/** @type {import('next').NextConfig} */
module.exports = {
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/app.html' }, { source: '/guide', destination: '/guide/index.html' }] };
  },
  async headers() {
    return [
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      // the usual locks: no guessing file types, no showing the app inside someone else's page, camera only for scanning friend codes
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
        { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=(), payment=(), usb=()' },
      ] },
    ];
  },
};
