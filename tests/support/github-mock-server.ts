/**
 * Stand-in for the GitHub GraphQL API, so the e2e build never calls GitHub. Run with
 * `node tests/support/github-mock-server.ts <port>`; the token it accepts comes from
 * `E2E_GITHUB_TOKEN`. See `playwright.config.ts`.
 */
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'

const port = Number(process.argv[2])
const token = process.env.E2E_GITHUB_TOKEN
if (!port || !token) throw new Error('Usage: E2E_GITHUB_TOKEN=… node … <port>')

const pinned = readFileSync(
  new URL('./github-pinned.json', import.meta.url),
  'utf8',
)

createServer((request, response) => {
  if (request.method === 'GET' && request.url === '/health') {
    response.end('ok')
    return
  }
  if (request.method !== 'POST' || request.url !== '/graphql') {
    response.writeHead(404).end()
    return
  }
  if (request.headers.authorization !== `bearer ${token}`) {
    response
      .writeHead(401, { 'content-type': 'application/json' })
      .end(JSON.stringify({ message: 'Bad credentials' }))
    return
  }
  response.writeHead(200, { 'content-type': 'application/json' }).end(pinned)
}).listen(port)
