import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    // Data, drawings and tests are long by nature, and are read one entry at a time.
    ignores: ['src/content/**', 'tests/**'],
    rules: {
      // The longest file had 214 lines when this was set. 250 leaves room for a small
      // change, and stops a file well before 300, where the contact form got hard to read.
      'max-lines': ['error', { max: 250 }],
      'no-nested-ternary': 'error',
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
  ]),
])
