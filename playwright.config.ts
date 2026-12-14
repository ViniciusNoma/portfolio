import { defineConfig, devices } from '@playwright/test'

import {
  contactEnv,
  contactMock,
  contactMockConfig,
} from './tests/support/contact-mock'
import { e2eGithubToken, githubMockPort } from './tests/support/github-mock'

const port = 3100
const localURL = `http://localhost:${port}`
const githubMock = `http://localhost:${githubMockPort}`

// With BASE_URL set, the axe spec and the real-cases spec run against a deployed
// site (a Vercel preview) instead of a local build with mocks.
const deployedURL = process.env.BASE_URL
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

const deployed = defineConfig({
  testDir: './tests/e2e',
  testMatch: /(a11y|site-cases)\.spec\.ts/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: deployedURL,
    // Passes Vercel Deployment Protection. No trace: it would record the header.
    extraHTTPHeaders: bypassSecret
      ? { 'x-vercel-protection-bypass': bypassSecret }
      : undefined,
    trace: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})

const local = defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: localURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: /contact-limits\.spec\.ts/,
    },
    // The site-wide daily cap is shared state: these run alone, after the rest.
    {
      name: 'contact-limits',
      use: { ...devices['Desktop Chrome'] },
      testMatch: /contact-limits\.spec\.ts/,
      dependencies: ['chromium'],
      fullyParallel: false,
    },
  ],
  webServer: [
    // The build fetches the pinned repositories from this mock, never from GitHub.
    {
      command: `node tests/support/github-mock-server.ts ${githubMockPort}`,
      url: `${githubMock}/health`,
      env: { E2E_GITHUB_TOKEN: e2eGithubToken },
      reuseExistingServer: !process.env.CI,
    },
    // Resend, siteverify and Upstash: the contact form never reaches a real service.
    {
      command: 'node tests/support/contact-mock-server.ts',
      url: `${contactMock}/health`,
      env: { E2E_CONTACT_MOCK: JSON.stringify(contactMockConfig) },
      reuseExistingServer: !process.env.CI,
    },
    // Tests run against the production build, as on Vercel.
    {
      command: `pnpm build && pnpm start -p ${port}`,
      url: `${localURL}/en`,
      env: {
        // Absolute URLs in the metadata point to this server.
        SITE_URL: localURL,
        // Placeholder cases (tests/support/cases-fixture.tsx) until the real ones arrive.
        E2E_CASES_FIXTURE: '1',
        GITHUB_TOKEN: e2eGithubToken,
        GITHUB_GRAPHQL_URL: `${githubMock}/graphql`,
        ...contactEnv,
      },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
})

export default deployedURL ? deployed : local
