/** @type {import('next').NextConfig} */
module.exports = {
  output: 'standalone',
  // El destino se fija en build-time (INTERNAL_API_URL); en runtime no cambia.
  async rewrites() {
    const target = process.env.INTERNAL_API_URL || 'http://127.0.0.1:4000';
    return [{ source: '/api-proxy/:path*', destination: `${target}/:path*` }];
  },
};
