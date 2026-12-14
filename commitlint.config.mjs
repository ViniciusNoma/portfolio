/** Conventional Commits types and scopes allowed in this repo. Branch names reuse `types`. */
export const types = [
  'feat',
  'fix',
  'refactor',
  'perf',
  'test',
  'docs',
  'ci',
  'chore',
  'build',
]

export const scopes = [
  'header',
  'hero',
  'about',
  'stacks',
  'projects',
  'contact',
  'cases',
  'i18n',
  'theme',
  'cv',
  'seo',
  'a11y',
  'ci',
  'deps',
]

/** @type {import('@commitlint/types').UserConfig} */
const config = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', types],
    'scope-enum': [2, 'always', scopes],
  },
}

export default config
