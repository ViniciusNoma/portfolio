import type { Locale } from '@/app/[lang]/dictionaries'

import type { Localized } from '../localized'

import {
  Arrow,
  boxClass,
  Diamond,
  Label,
  noteClass,
  type Lines,
} from './shapes'

const labels = {
  start: { pt: ['Notificação recebida'], en: ['Notification received'] },
  inProgress: {
    pt: ['Outra cópia', 'em andamento?'],
    en: ['Another copy', 'in progress?'],
  },
  wait: { pt: ['Esperar a vez'], en: ['Wait its turn'] },
  recorded: { pt: ['Já foi', 'registrada?'], en: ['Already', 'recorded?'] },
  rejected: {
    pt: ['O banco', 'recusa a cópia?'],
    en: ['Database', 'rejects it?'],
  },
  duplicate: {
    pt: ['Duplicada', 'não é processada', 'de novo'],
    en: ['Duplicate', 'not processed', 'again'],
  },
  process: { pt: ['Registrar e processar'], en: ['Record and process'] },
} satisfies Record<string, Lines>

const barriers = {
  first: { pt: '1ª barreira', en: '1st barrier' },
  second: { pt: '2ª barreira', en: '2nd barrier' },
}

const answers = { yes: { pt: 'sim', en: 'yes' }, no: { pt: 'não', en: 'no' } }

/** The text equivalent of the diagram, shown as its caption. */
export const webhookIdempotencyDescription: Localized = {
  pt: 'Fluxo de decisão de uma notificação recebida. A 1ª barreira verifica se há outra cópia em andamento; se há, a notificação precisa esperar a vez. Depois, o serviço verifica se ela já foi registrada; se foi, fica marcada como duplicada e não é processada de novo. Se não foi, o serviço tenta gravar, e a 2ª barreira entra: se o banco recusa a cópia, ela também não é processada de novo. Se aceita, o serviço segue para registrar e processar a notificação.',
  en: 'Decision flow of a notification received. The 1st barrier checks for another copy in progress; if there is one, the notification has to wait its turn. Then the service checks whether it was already recorded; if so, it is marked as a duplicate and not processed again. If not, the service tries to write it, and the 2nd barrier comes in: if the database rejects it, the copy is not processed again either. If the database accepts it, the service goes on to record and process the notification.',
}

const width = 380
const center = 130
const side = 312
const box = { width: 180, height: 40 }
const diamond = { halfWidth: 92, halfHeight: 36 }
const right = center + diamond.halfWidth
const start = { y: 4 }
const inProgress = { y: 108 }
const wait = { y: 90, width: 124, height: 36 }
const recorded = { y: 240 }
const duplicate = { y: 266, width: 124, height: 64 }
const rejected = { y: 356 }
const process = { y: 428 }
const height = process.y + box.height + 6

// The line from "wait its turn" joins the way down to the next question here.
const joinY = 182

/**
 * How a repeated payment notification is told apart from a new one (issue #35). A decision
 * flow, not the company's architecture. Hidden from assistive technology: the caption has
 * the same content.
 */
export function WebhookIdempotencyDiagram({ lang }: { lang: Locale }) {
  // Each question, the barrier it stands for and where its "no" leads.
  const questions = [
    {
      y: inProgress.y,
      lines: labels.inProgress,
      barrier: barriers.first,
      next: recorded.y - diamond.halfHeight,
    },
    {
      y: recorded.y,
      lines: labels.recorded,
      barrier: undefined,
      next: rejected.y - diamond.halfHeight,
    },
    {
      y: rejected.y,
      lines: labels.rejected,
      barrier: barriers.second,
      next: process.y,
    },
  ]
  const firstTop = inProgress.y - diamond.halfHeight

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto w-full max-w-md"
      aria-hidden="true"
      data-case-diagram="webhook-idempotency"
    >
      <rect
        x={center - box.width / 2}
        y={start.y}
        {...box}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.start[lang]} x={center} y={start.y + 24} />
      <Arrow
        d={`M${center} ${start.y + box.height}V${firstTop - 6}`}
        x={center}
        y={firstTop}
      />

      {questions.map(({ y, lines, barrier, next }) => {
        const bottom = y + diamond.halfHeight
        return (
          <g key={y}>
            <Diamond cx={center} cy={y} {...diamond} />
            <Label lines={lines[lang]} x={center} y={y - 3} allTitles />
            {barrier && (
              <text x={4} y={y - 24} className={noteClass}>
                {barrier[lang]}
              </text>
            )}
            <text x={right + 2} y={y - 8} className={noteClass}>
              {answers.yes[lang]}
            </text>
            <Arrow d={`M${center} ${bottom}V${next - 6}`} x={center} y={next} />
            <text x={center + 8} y={bottom + 18} className={noteClass}>
              {answers.no[lang]}
            </text>
          </g>
        )
      })}

      {/* Another copy in progress: wait, then go on to the next question. */}
      <Arrow
        d={`M${right} ${inProgress.y}H${side - wait.width / 2 - 6}`}
        x={side - wait.width / 2}
        y={inProgress.y}
        to="right"
      />
      <rect
        x={side - wait.width / 2}
        y={wait.y}
        width={wait.width}
        height={wait.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.wait[lang]} x={side} y={inProgress.y + 4} />
      <Arrow
        d={`M${side} ${wait.y + wait.height}V${joinY}H${center + 7}`}
        x={center + 1}
        y={joinY}
        to="left"
      />

      {/* Already recorded, or rejected by the database: a duplicate. */}
      <Arrow
        d={`M${right} ${recorded.y}H${side}V${duplicate.y - 6}`}
        x={side}
        y={duplicate.y}
      />
      <Arrow
        d={`M${right} ${rejected.y}H${side}V${duplicate.y + duplicate.height + 6}`}
        x={side}
        y={duplicate.y + duplicate.height}
        to="up"
      />
      <rect
        x={side - duplicate.width / 2}
        y={duplicate.y}
        width={duplicate.width}
        height={duplicate.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.duplicate[lang]} x={side} y={duplicate.y + 21} />

      <rect
        x={center - box.width / 2}
        y={process.y}
        {...box}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.process[lang]} x={center} y={process.y + 24} />
    </svg>
  )
}
