import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Custom social preview images of pinned repositories (issue #8). Keep in sync with
    // `customImageHost` in src/sections/projects/pinned-repositories.ts.
    remotePatterns: [
      new URL('https://repository-images.githubusercontent.com/**'),
    ],
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
