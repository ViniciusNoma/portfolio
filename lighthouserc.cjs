// Lighthouse CI against a deployed site: .github/workflows/preview.yml.
// Default Lighthouse settings: mobile emulation with simulated throttling.
const baseUrl = process.env.LHCI_BASE_URL
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET

if (!baseUrl) throw new Error('LHCI_BASE_URL is not set')

const minScore = { minScore: 0.95, aggregationMethod: 'median-run' }

module.exports = {
  ci: {
    collect: {
      // The home pages and every case page (slugs from src/content/cases.ts).
      url: ['pt', 'en'].flatMap((lang) =>
        [
          '',
          '/cases/latam-payment-rails',
          '/cases/webhook-idempotency',
          '/cases/card-data-protection',
          '/cases/fiscal-compliance-v2-api',
          '/cases/certificate-issuing',
          '/cases/articles-page-static',
        ].map((path) => `${baseUrl}/${lang}${path}`),
      ),
      numberOfRuns: 3,
      settings: {
        // Vercel sends `x-robots-tag: noindex` on every preview deployment,
        // never on production, so this audit can only fail here.
        skipAudits: ['is-crawlable'],
        // Passes Vercel Deployment Protection. Lighthouse stores it in the
        // reports as "[REDACTED]"; the workflow checks that before upload.
        // The cookie covers requests sent without these headers, such as the
        // robots.txt fetch of the SEO audit.
        ...(bypassSecret && {
          extraHeaders: JSON.stringify({
            'x-vercel-protection-bypass': bypassSecret,
            'x-vercel-set-bypass-cookie': 'true',
          }),
        }),
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', minScore],
        'categories:accessibility': ['error', minScore],
        'categories:best-practices': ['error', minScore],
        'categories:seo': ['error', minScore],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lhci-report',
    },
  },
}
