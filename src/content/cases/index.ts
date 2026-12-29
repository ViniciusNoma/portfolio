import { articlesPageStatic } from './articles-page-static'
import { cardDataProtection } from './card-data-protection'
import { certificateIssuing } from './certificate-issuing'
import { fiscalComplianceV2Api } from './fiscal-compliance-v2-api'
import { latamPaymentRails } from './latam-payment-rails'
import { webhookIdempotency } from './webhook-idempotency'
import type { CaseStudy } from './types'

export type { CaseStudy }

/**
 * Case studies, in the order of the home page (issue #33, reordered in #56; texts in #40,
 * #35, #39, #60 and #61). Every fact and number comes from the owner's notes. While the list is
 * empty, the Cases section and its header link are hidden and there is no case page.
 */
export const cases: readonly CaseStudy[] = [
  latamPaymentRails,
  webhookIdempotency,
  cardDataProtection,
  certificateIssuing,
  articlesPageStatic,
  fiscalComplianceV2Api,
]
