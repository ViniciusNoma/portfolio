import type { Locale } from '@/app/[lang]/dictionaries'

import type { Localized } from '../localized'

import {
  Arrow,
  boxClass,
  Diamond,
  Head,
  Label,
  lineClass,
  noteClass,
  type Lines,
} from './shapes'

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
  failed: {
    pt: ['A chamada falha', 'por exemplo,', 'timeout'],
    en: ['The call fails', 'for example,', 'a timeout'],
  },
  another: { pt: ['Outro', 'provedor?'], en: ['Another', 'provider?'] },
  error: { pt: ['Status de erro'], en: ['Error status'] },
} satisfies Record<string, Lines>

const answers = { yes: { pt: 'sim', en: 'yes' }, no: { pt: 'não', en: 'no' } }

/** The text equivalent of the diagram, shown as its caption. */
export const latamPaymentRailsDescription: Localized = {
  pt: 'Fluxo de decisão do pay-in. O serviço envia a transação ao próximo provedor da lista de prioridade. Se o provedor aceita, a transação fica pendente até o webhook de status. Se a chamada falha (por exemplo, por timeout), o serviço tenta o próximo provedor da lista; sem outro provedor, a transação vai para o status de erro.',
  en: 'Decision flow of a pay-in. The service sends the transaction to the next provider on the priority list. If the provider accepts it, the transaction stays pending until the status webhook. If the call fails (for example, a timeout), the service tries the next provider on the list; with no provider left, the transaction goes to the error status.',
}

const width = 380
const center = width / 2
// The two outcomes of a call to a provider, left to right.
const column = { accepted: 84, failed: 296 }
const branch = { y: 232, width: 136, height: 64 }
const send = { x: 70, y: 72, width: 240, height: 48 }
const response = { y: 172, halfWidth: 80, halfHeight: 30 }
const another = { y: 348, halfWidth: 52, halfHeight: 30 }
const error = { y: 406, height: 36 }
const height = error.y + error.height + 6

/**
 * How the service picks a provider for a pay-in (issue #40): try the providers in priority
 * order, moving to the next one when a call fails. A decision flow, not the company's
 * architecture. Hidden from assistive technology: the caption has the same content.
 */
export function LatamPaymentRailsDiagram({ lang }: { lang: Locale }) {
  const branchTop = branch.y
  const outcomes = [
    [column.accepted, labels.accepted],
    [column.failed, labels.failed],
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

      {/* The two outcomes leave the left and right corners of the diamond. */}
      <Arrow
        d={`M${center - response.halfWidth} ${response.y}H${column.accepted}V${branchTop - 6}`}
        x={column.accepted}
        y={branchTop}
      />
      <Arrow
        d={`M${center + response.halfWidth} ${response.y}H${column.failed}V${branchTop - 6}`}
        x={column.failed}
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
        d={`M${column.failed} ${branch.y + branch.height}V${another.y - another.halfHeight - 6}`}
        x={column.failed}
        y={another.y - another.halfHeight}
      />
      <Diamond
        cx={column.failed}
        cy={another.y}
        halfWidth={another.halfWidth}
        halfHeight={another.halfHeight}
      />
      <Label
        lines={labels.another[lang]}
        x={column.failed}
        y={another.y - 3}
        allTitles
      />

      {/* Yes: back to the next provider on the list. */}
      <path
        d={`M${column.failed + another.halfWidth} ${another.y}H${width - 6}V${send.y + send.height / 2}H${send.x + send.width + 7}`}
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
        d={`M${column.failed} ${another.y + another.halfHeight}V${error.y - 6}`}
        x={column.failed}
        y={error.y}
      />
      <text
        x={column.failed + 8}
        y={another.y + another.halfHeight + 16}
        className={noteClass}
      >
        {answers.no[lang]}
      </text>
      <rect
        x={column.failed - branch.width / 2}
        y={error.y}
        width={branch.width}
        height={error.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.error[lang]} x={column.failed} y={error.y + 22} />
    </svg>
  )
}
