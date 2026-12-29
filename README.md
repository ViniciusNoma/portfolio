# portfolio

Personal portfolio of Vinicius Noma, Full Stack Software Engineer focused on backend and payments, in Portuguese and English.

**Live site: [portfolio-beige-one-20.vercel.app](https://portfolio-beige-one-20.vercel.app)**

## Case studies

Each case says what the constraint was, what I led, why I chose that path and what changed in production.

- [Bank transfers in Latin America](https://portfolio-beige-one-20.vercel.app/en/cases/latam-payment-rails): a staged launch and fallback between providers
- [Webhook idempotency](https://portfolio-beige-one-20.vercel.app/en/cases/webhook-idempotency): two barriers against processing the same payment twice
- [Card data protection](https://portfolio-beige-one-20.vercel.app/en/cases/card-data-protection): one central point and a CI rule for the PCI DSS certification
- [Certificate issuing](https://portfolio-beige-one-20.vercel.app/en/cases/certificate-issuing): observability first, then the rewrite
- [Articles page](https://portfolio-beige-one-20.vercel.app/en/cases/articles-page-static): static pages with revalidation to bring in organic traffic
- [Fiscal compliance](https://portfolio-beige-one-20.vercel.app/en/cases/fiscal-compliance-v2-api): a v2 API to evolve without breaking integrated clients

## Engineering decisions

| Decision                                                                                | Why                                                                                    |
| --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Static pages, revalidated every hour (ISR)                                              | Fast responses, and pinning a repository on GitHub updates the site without a deploy   |
| Server Components by default, `'use client'` only on interactive components             | Less JavaScript in the browser; the content and the links work without it              |
| Own dictionaries instead of an i18n library                                             | Two languages do not justify a dependency, and the texts stay out of the client bundle |
| Contact form as a Server Action, with a honeypot, Cloudflare Turnstile and a rate limit | Layers against spam. If the rate limiter is down, messages still go through            |
| Quality checks against the preview deployment                                           | Lighthouse and axe test what will be published, not a local build                      |

The full list, with the reasoning, is in the [v1 spec](https://github.com/ViniciusNoma/portfolio/issues/1) and the [case studies spec](https://github.com/ViniciusNoma/portfolio/issues/31).

## Quality checks

On every pull request, CI runs:

- lint, type check, unit tests and build;
- Lighthouse on every page, in both languages (mobile, median of 3 runs): it fails below 95 in any of the four scores;
- axe accessibility tests in the light and dark themes.

The measured scores are in the summary of each [Preview run](https://github.com/ViniciusNoma/portfolio/actions/workflows/preview.yml).

## Stack

- Next.js (App Router), TypeScript, Tailwind CSS v4, Radix primitives
- Vercel, GitHub GraphQL API, Resend, Cloudflare Turnstile, Upstash Redis
- Vitest, Playwright, axe, Lighthouse CI

## Run it locally

Requires Node 26 and pnpm.

```bash
pnpm install
pnpm dev
```

The site opens at `http://localhost:3000`. No environment variable is required: without them, Projects shows no repositories and the contact form is replaced by the e-mail address. [`.env.example`](.env.example) describes each one.

```bash
pnpm test
pnpm exec playwright install chromium
pnpm test:e2e
```

The e2e tests run against a production build, with local mocks of the external services.

## Change the code

The [code guide](docs/code-guide.md) says where things are, how to make common changes and how to check them.

## License

The code is released under the [MIT License](LICENSE). Texts, photos and résumé files are © Vinicius Noma, all rights reserved. Technology logos are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
