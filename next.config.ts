import type { NextConfig } from 'next'

export default {
  // Screenshots are full of small text, which the default quality of 75 blurs.
  images: { qualities: [90] },
  // The site's first address. Google knows the other one.
  redirects: async () => [{
    source: '/:path*',
    has: [{ type: 'host', value: 'nirakar24\\.vercel\\.app' }],
    destination: 'https://nirakarjena.vercel.app/:path*',
    permanent: true,
  }],
} satisfies NextConfig
