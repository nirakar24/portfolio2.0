import type { NextConfig } from 'next'

// Screenshots are full of small text, which the default quality of 75 blurs.
export default { images: { qualities: [90] } } satisfies NextConfig
