import type { Locale } from '@/app/[lang]/dictionaries'

import type { Localized } from '../projects'

const labels = {
  merchant: { pt: 'Merchant', en: 'Merchant' },
  gateway: { pt: 'Gateway de pagamentos', en: 'Payment gateway' },
  service: {
    pt: 'Serviço de transferência bancária',
    en: 'Bank transfer service',
  },
  routing: {
    pt: 'Roteamento por prioridade (pay-in)',
    en: 'Priority routing (pay-in)',
  },
  fallback: { pt: 'fallback', en: 'fallback' },
  webhooks: { pt: 'Webhooks dos PSPs', en: 'PSP webhooks' },
  useCases: { pt: 'Use cases de estado', en: 'State use cases' },
  states: {
    pt: 'autorizado · recusado · expirado · liquidado',
    en: 'authorized · declined · expired · settled',
  },
  events: { pt: 'Eventos NATS', en: 'NATS events' },
} satisfies Record<string, Localized>

/** The text equivalent of the diagram, shown as its caption. */
export const latamPaymentRailsDescription: Localized = {
  pt: 'O merchant chama o gateway de pagamentos, que envia a requisição ao serviço de transferência bancária. No pay-in, o serviço tenta a Paysafe e a Monnet numa ordem de prioridade configurável e passa para o próximo provedor em erro de rede, 5xx ou timeout, mas não numa recusa de negócio do PSP. Os PSPs enviam webhooks de status; o serviço executa o use case de autorizado, recusado, expirado ou liquidado e publica a mudança como evento NATS.',
  en: 'The merchant calls the payment gateway, which sends the request to the bank transfer service. On pay-in, the service tries Paysafe and Monnet in a configurable priority order and moves to the next provider on a network error, a 5xx or a timeout, but not on a business refusal from the PSP. The PSPs send status webhooks; the service runs the authorized, declined, expired or settled use case and publishes the change as a NATS event.',
}

const width = 340
const center = width / 2
const box = { x: 20, width: 300, height: 44 }
const psp = { width: 120, left: 20, right: 200 }
// Top of each row, from the merchant down to the NATS events.
const row = {
  merchant: 4,
  gateway: 76,
  service: 148,
  routing: 220,
  psps: 292,
  webhooks: 364,
  useCases: 436,
  events: 520,
}
const useCasesHeight = 56
const height = row.events + box.height + 4

const boxClass = 'fill-surface stroke-border-input'
const lineClass = 'fill-none stroke-text-muted'
const headClass = 'fill-text-muted'
const titleClass = 'fill-text text-[13px] font-medium'

/** An arrowhead whose tip is at (x, y), pointing down, left or right. */
function Head({
  x,
  y,
  to = 'down',
}: {
  x: number
  y: number
  to?: 'down' | 'left' | 'right'
}) {
  const points = {
    down: `${x - 4},${y - 7} ${x + 4},${y - 7} ${x},${y}`,
    left: `${x + 7},${y - 4} ${x + 7},${y + 4} ${x},${y}`,
    right: `${x - 7},${y - 4} ${x - 7},${y + 4} ${x},${y}`,
  }[to]
  return <polygon points={points} className={headClass} />
}

/** A straight arrow down the middle, from the bottom of one row to the top of the next. */
function Down({ from, to }: { from: number; to: number }) {
  return (
    <g>
      <path d={`M${center} ${from}V${to - 6}`} className={lineClass} />
      <Head x={center} y={to} />
    </g>
  )
}

function Box({
  y,
  label,
  x = box.x,
  boxWidth = box.width,
  boxHeight = box.height,
  highlight = false,
}: {
  y: number
  label: string
  x?: number
  boxWidth?: number
  boxHeight?: number
  highlight?: boolean
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={boxWidth}
        height={boxHeight}
        rx="6"
        className={highlight ? 'fill-surface stroke-accent' : boxClass}
        strokeWidth={highlight ? 2 : 1}
      />
      <text
        x={x + boxWidth / 2}
        y={y + boxHeight / 2 + 4.5}
        textAnchor="middle"
        className={titleClass}
      >
        {label}
      </text>
    </g>
  )
}

/**
 * The LATAM bank transfer flow (issue #40): merchant → payment gateway → bank transfer
 * service → priority routing between Paysafe and Monnet → PSP webhooks → state use cases →
 * NATS events. Hidden from assistive technology: the caption has the same content.
 */
export function LatamPaymentRailsDiagram({ lang }: { lang: Locale }) {
  const pspCenters = [
    psp.left + psp.width / 2,
    psp.right + psp.width / 2,
  ] as const
  const pspMiddle = row.psps + box.height / 2

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto w-full max-w-sm"
      aria-hidden="true"
      data-case-diagram="latam-payment-rails"
    >
      <Box y={row.merchant} label={labels.merchant[lang]} />
      <Down from={row.merchant + box.height} to={row.gateway} />
      <Box y={row.gateway} label={labels.gateway[lang]} />
      <Down from={row.gateway + box.height} to={row.service} />
      <Box y={row.service} label={labels.service[lang]} />
      <Down from={row.service + box.height} to={row.routing} />
      <Box y={row.routing} label={labels.routing[lang]} highlight />

      {/* The routing splits to both PSPs; their webhooks come back together. */}
      {pspCenters.map((x) => (
        <g key={x}>
          <path
            d={`M${center} ${row.routing + box.height}V${row.routing + box.height + 14}H${x}V${row.psps - 6}`}
            className={lineClass}
          />
          <Head x={x} y={row.psps} />
          <path
            d={`M${x} ${row.psps + box.height}V${row.psps + box.height + 14}H${center}V${row.webhooks - 6}`}
            className={lineClass}
          />
        </g>
      ))}
      <Head x={center} y={row.webhooks} />

      <Box y={row.psps} x={psp.left} boxWidth={psp.width} label="Paysafe" />
      <Box y={row.psps} x={psp.right} boxWidth={psp.width} label="Monnet" />
      <path
        d={`M${psp.left + psp.width + 7} ${pspMiddle + 6}H${psp.right - 7}`}
        className={lineClass}
      />
      <Head x={psp.left + psp.width} y={pspMiddle + 6} to="left" />
      <Head x={psp.right} y={pspMiddle + 6} to="right" />
      <text
        x={center}
        y={pspMiddle - 2}
        textAnchor="middle"
        className="fill-text-muted text-[11px]"
      >
        {labels.fallback[lang]}
      </text>

      <Box y={row.webhooks} label={labels.webhooks[lang]} />
      <Down from={row.webhooks + box.height} to={row.useCases} />
      <rect
        x={box.x}
        y={row.useCases}
        width={box.width}
        height={useCasesHeight}
        rx="6"
        className={boxClass}
      />
      <text
        x={center}
        y={row.useCases + 23}
        textAnchor="middle"
        className={titleClass}
      >
        {labels.useCases[lang]}
      </text>
      <text
        x={center}
        y={row.useCases + 42}
        textAnchor="middle"
        className="fill-text-muted text-[11px]"
      >
        {labels.states[lang]}
      </text>
      <Down from={row.useCases + useCasesHeight} to={row.events} />
      <Box y={row.events} label={labels.events[lang]} />
    </svg>
  )
}
