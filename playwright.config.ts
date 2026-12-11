import { defineConfig, devices } from '@playwright/test'

import { e2eGithubToken, githubMockPort } from './tests/support/github-mock'

const port = 3100
const baseURL = `http://localhost:${port}`
const githubMock = `http://localhost:${githubMockPort}`

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    // The build fetches the pinned repositories from this mock, never from GitHub.
    {
      command: `node tests/support/github-mock-server.ts ${githubMockPort}`,
      url: `${githubMock}/health`,
      env: { E2E_GITHUB_TOKEN: e2eGithubToken },
      reuseExistingServer: !process.env.CI,
    },
    // Tests run against the production build, as on Vercel.
    {
      command: `pnpm build && pnpm start -p ${port}`,
      url: `${baseURL}/en`,
      env: {
        GITHUB_TOKEN: e2eGithubToken,
        GITHUB_GRAPHQL_URL: `${githubMock}/graphql`,
      },
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
})
