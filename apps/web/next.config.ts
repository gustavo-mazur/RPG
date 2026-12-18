import type { NextConfig } from 'next'

const config: NextConfig = {
  transpilePackages: ['@rpg/ui', '@rpg/catalog', '@rpg/schemas', '@rpg/rules'],
  devIndicators: false,
  poweredByHeader: false,
  async headers() {
    return [
      {source: '/:path*', headers: [
        {key: 'X-Content-Type-Options', value: 'nosniff'},
        {key: 'Referrer-Policy', value: 'no-referrer'},
        {key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
      ]},
      {source: '/sw.js', headers: [{key: 'Cache-Control', value: 'no-cache'}]},
    ]
  }
}
export default config
