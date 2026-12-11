# portfolio

Personal portfolio of Vinicius Noma, Full Stack Software Engineer. One page in Portuguese and English: about, tech stack, featured GitHub projects, contact form and résumé download.

> Work in progress. The plan lives in the [spec issue](../../issues/1) and the [v1 milestone](../../milestone/1).

## Stack

- Next.js (App Router) + TypeScript, Tailwind CSS v4, Radix primitives
- Hosted on Vercel: static pages with ISR, `proxy.ts` for locale routing
- GitHub GraphQL API for pinned repositories
- Contact form: Server Action + Resend, Cloudflare Turnstile, Upstash rate limiting
- Vitest, Playwright and axe; Lighthouse CI on every pull request

## License

The code is released under the [MIT License](LICENSE). Texts, photos and résumé files are © Vinicius Noma, all rights reserved. Technology logos are credited in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
