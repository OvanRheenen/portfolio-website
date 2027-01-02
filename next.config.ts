import type { NextConfig } from "next";
import { withPayload } from '@payloadcms/next/withPayload';

const supabaseHost = new URL(process.env.S3_ENDPOINT!).hostname;

const securityHeaders = [
  // No script-src: strict script rules need a nonce per request, which rules out static pages.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  // 'self' and not 'none', so Payload's live preview can still frame the site.
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: '/:path*', headers: securityHeaders }],
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(','),
  images: {
    // Vercel's free plan allows 5,000 image transformations a month. Every size of an image
    // costs one, and another each time its cache expires, so cache long and offer few sizes.
    // A new upload gets a new URL, so it shows up right away. Cropping an existing image in the
    // admin keeps its URL, so visitors can see the old crop until the cache expires.
    minimumCacheTTL: 60 * 60 * 24 * 31, // 31 days
    deviceSizes: [828, 1200, 1920, 3840],
    imageSizes: [96], // the 30px dots, sharp up to 3x screens
    remotePatterns: [
      {
        protocol: 'https',
        hostname: supabaseHost,
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

export default withPayload(nextConfig);
