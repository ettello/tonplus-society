/** @type {import('next').NextConfig} */
module.exports = {
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/app.html' }, { source: '/guide', destination: '/guide/index.html' }] };
  },
  async headers() {
    return [{ source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] }];
  },
};
