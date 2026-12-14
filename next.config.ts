import type { NextConfig } from 'next'

// The e2e build renders placeholder cases until the real ones arrive (issue #33). Never set
// on Vercel.
const casesFixture = process.env.E2E_CASES_FIXTURE === '1'

const nextConfig: NextConfig = {
  images: {
    // Custom social preview images of pinned repositories (issue #8). Keep in sync with
    // `customImageHost` in src/sections/projects/pinned-repositories.ts.
    remotePatterns: [
      new URL('https://repository-images.githubusercontent.com/**'),
    ],
  },
  turbopack: {
    resolveAlias: casesFixture
      ? { '@/content/cases': './tests/support/cases-fixture.tsx' }
      : {},
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
