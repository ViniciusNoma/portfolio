// Pre-push hook: every branch pushed must be named `<type>/<issue>-<slug>`,
// e.g. `feat/12-contact-form`. `main` and `dependabot/*` are allowed too.
// Git passes one line per pushed ref on stdin:
// `<local ref> <local sha> <remote ref> <remote sha>`.
import { readFileSync } from 'node:fs'

import { types } from '../../commitlint.config.mjs'

const pattern = new RegExp(`^(${types.join('|')})/\\d+-[a-z0-9]+(-[a-z0-9]+)*$`)
const deletedSha = /^0+$/

function isValidBranchName(name) {
  return name === 'main' || name.startsWith('dependabot/') || pattern.test(name)
}

const invalid = readFileSync(0, 'utf8')
  .split('\n')
  .map((line) => line.trim().split(/\s+/))
  .filter(([, , remoteRef]) => remoteRef?.startsWith('refs/heads/'))
  .filter(([, localSha]) => !deletedSha.test(localSha))
  .map(([, , remoteRef]) => remoteRef.slice('refs/heads/'.length))
  .filter((name) => !isValidBranchName(name))

if (invalid.length > 0) {
  for (const name of invalid) {
    console.error(`Invalid branch name: "${name}".`)
  }
  console.error(
    `Use <type>/<issue>-<slug>, e.g. feat/12-contact-form (types: ${types.join(', ')}).`,
  )
  console.error('Rename it with: git branch -m <new-name>')
  process.exit(1)
}
