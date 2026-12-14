import type { Locale } from '@/app/[lang]/dictionaries'

import type { Localized } from '../projects'

type Lines = Record<Locale, readonly string[]>

const labels = {
  start: { pt: ['Novo pay-in'], en: ['New pay-in'] },
  send: {
    pt: ['Enviar ao próximo provedor', 'da lista de prioridade'],
    en: ['Send to the next provider', 'on the priority list'],
  },
  response: { pt: ['Resposta do', 'provedor'], en: ['Provider', 'response'] },
  accepted: {
    pt: ['Aceito', 'pendente até o', 'webhook de status'],
    en: ['Accepted', 'pending until the', 'status webhook'],
  },
  refusal: {
    pt: ['Recusa de negócio', 'para na hora,', 'sem fallback'],
    en: ['Business refusal', 'stops at once,', 'no fallback'],
  },
  transient: {
    pt: ['Erro transitório', 'rede, 5xx,', 'timeout'],
    en: ['Transient error', 'network, 5xx,', 'timeout'],
  },
  another: { pt: ['Outro', 'provedor?'], en: ['Another', 'provider?'] },
  error: { pt: ['Status de erro'], en: ['Error status'] },
} satisfies Record<string, Lines>

const answers = { yes: { pt: 'sim', en: 'yes' }, no: { pt: 'não', en: 'no' } }

/** The text equivalent of the diagram, shown as its caption. */
export const latamPaymentRailsDescription: Localized = {
  pt: 'Fluxo de decisão do pay-in. O serviço envia a transação ao próximo provedor da lista de prioridade. Se o provedor aceita, a transação fica pendente até o webhook de status. Se ele recusa por uma regra de negócio, o fluxo para na hora, sem fallback. Se há um erro transitório (rede, 5xx ou timeout), o serviço tenta o próximo provedor da lista; sem outro provedor, a transação vai para o status de erro.',
  en: 'Decision flow of a pay-in. The service sends the transaction to the next provider on the priority list. If the provider accepts it, the transaction stays pending until the status webhook. If the provider refuses it on a business rule, the flow stops at once, with no fallback. On a transient error (network, 5xx or timeout), the service tries the next provider on the list; with no provider left, the transaction goes to the error status.',
}

const width = 380
const center = width / 2
// The three outcomes of a provider response, left to right.
const column = { accepted: 64, refusal: 190, transient: 316 }
const branch = { y: 244, width: 116, height: 64 }
const send = { x: 70, y: 72, width: 240, height: 48 }
const response = { y: 172, halfWidth: 80, halfHeight: 30 }
const another = { y: 360, halfWidth: 52, halfHeight: 30 }
const error = { y: 418, height: 36 }
const height = error.y + error.height + 6

const boxClass = 'fill-surface stroke-border-input'
const lineClass = 'fill-none stroke-text-muted'
const titleClass = 'fill-text text-[12px] font-semibold'
const noteClass = 'fill-text-muted text-[11px]'

/** An arrowhead whose tip is at (x, y), pointing down or left. */
function Head({
  x,
  y,
  to = 'down',
}: {
  x: number
  y: number
  to?: 'down' | 'left'
}) {
  const points =
    to === 'down'
      ? `${x - 4},${y - 7} ${x + 4},${y - 7} ${x},${y}`
      : `${x + 7},${y - 4} ${x + 7},${y + 4} ${x},${y}`
  return <polygon points={points} className="fill-text-muted" />
}

/** An arrow along `d` that ends pointing down at (x, y). */
function Arrow({ d, x, y }: { d: string; x: number; y: number }) {
  return (
    <g>
      <path d={d} className={lineClass} />
      <Head x={x} y={y} />
    </g>
  )
}

/** Centred lines of text; the first is the title, the rest are notes. */
function Label({
  lines,
  x,
  y,
  allTitles = false,
}: {
  lines: readonly string[]
  x: number
  y: number
  allTitles?: boolean
}) {
  return lines.map((line, index) => (
    <text
      key={line}
      x={x}
      y={y + index * 15}
      textAnchor="middle"
      className={index === 0 || allTitles ? titleClass : noteClass}
    >
      {line}
    </text>
  ))
}

function Diamond({
  cx,
  cy,
  halfWidth,
  halfHeight,
}: {
  cx: number
  cy: number
  halfWidth: number
  halfHeight: number
}) {
  return (
    <polygon
      points={`${cx},${cy - halfHeight} ${cx + halfWidth},${cy} ${cx},${cy + halfHeight} ${cx - halfWidth},${cy}`}
      className="fill-surface stroke-accent"
      strokeWidth={2}
    />
  )
}

/**
 * How the service picks a provider for a pay-in (issue #40): try the providers in priority
 * order; a business refusal stops, a transient error moves to the next provider. A decision
 * flow, not the company's architecture. Hidden from assistive technology: the caption has
 * the same content.
 */
export function LatamPaymentRailsDiagram({ lang }: { lang: Locale }) {
  const branchTop = branch.y
  const outcomes = [
    [column.accepted, labels.accepted],
    [column.refusal, labels.refusal],
    [column.transient, labels.transient],
  ] as const

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto w-full max-w-md"
      aria-hidden="true"
      data-case-diagram="latam-payment-rails"
    >
      <rect x={100} y={4} width={180} height={40} rx="6" className={boxClass} />
      <Label lines={labels.start[lang]} x={center} y={28} />
      <Arrow d={`M${center} 44V${send.y - 6}`} x={center} y={send.y} />

      <rect
        x={send.x}
        y={send.y}
        width={send.width}
        height={send.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.send[lang]} x={center} y={send.y + 20} allTitles />
      <Arrow
        d={`M${center} ${send.y + send.height}V${response.y - response.halfHeight - 6}`}
        x={center}
        y={response.y - response.halfHeight}
      />

      <Diamond
        cx={center}
        cy={response.y}
        halfWidth={response.halfWidth}
        halfHeight={response.halfHeight}
      />
      <Label
        lines={labels.response[lang]}
        x={center}
        y={response.y - 3}
        allTitles
      />

      {/* The three outcomes leave the left, bottom and right corners of the diamond. */}
      <Arrow
        d={`M${center - response.halfWidth} ${response.y}H${column.accepted}V${branchTop - 6}`}
        x={column.accepted}
        y={branchTop}
      />
      <Arrow
        d={`M${center} ${response.y + response.halfHeight}V${branchTop - 6}`}
        x={center}
        y={branchTop}
      />
      <Arrow
        d={`M${center + response.halfWidth} ${response.y}H${column.transient}V${branchTop - 6}`}
        x={column.transient}
        y={branchTop}
      />
      {outcomes.map(([x, lines]) => (
        <g key={x}>
          <rect
            x={x - branch.width / 2}
            y={branch.y}
            width={branch.width}
            height={branch.height}
            rx="6"
            className={boxClass}
          />
          <Label lines={lines[lang]} x={x} y={branch.y + 20} />
        </g>
      ))}

      <Arrow
        d={`M${column.transient} ${branch.y + branch.height}V${another.y - another.halfHeight - 6}`}
        x={column.transient}
        y={another.y - another.halfHeight}
      />
      <Diamond
        cx={column.transient}
        cy={another.y}
        halfWidth={another.halfWidth}
        halfHeight={another.halfHeight}
      />
      <Label
        lines={labels.another[lang]}
        x={column.transient}
        y={another.y - 3}
        allTitles
      />

      {/* Yes: back to the next provider on the list. */}
      <path
        d={`M${column.transient + another.halfWidth} ${another.y}H${width - 6}V${send.y + send.height / 2}H${send.x + send.width + 7}`}
        className={lineClass}
      />
      <Head x={send.x + send.width} y={send.y + send.height / 2} to="left" />
      <text
        x={width - 10}
        y={another.y - 10}
        textAnchor="end"
        className={noteClass}
      >
        {answers.yes[lang]}
      </text>

      {/* No: the transaction ends in the error status. */}
      <Arrow
        d={`M${column.transient} ${another.y + another.halfHeight}V${error.y - 6}`}
        x={column.transient}
        y={error.y}
      />
      <text
        x={column.transient + 8}
        y={another.y + another.halfHeight + 16}
        className={noteClass}
      >
        {answers.no[lang]}
      </text>
      <rect
        x={column.transient - branch.width / 2}
        y={error.y}
        width={branch.width}
        height={error.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.error[lang]} x={column.transient} y={error.y + 22} />
    </svg>
  )
}
