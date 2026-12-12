/** Port of the GitHub GraphQL mock (`github-mock-server.ts`) used by the e2e build. */
export const githubMockPort = 3101

/** Fake token of the e2e build: the tests check it never reaches the client. */
export const e2eGithubToken = 'e2e-github-token-must-stay-on-the-server'
