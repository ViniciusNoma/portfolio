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
  request: {
    pt: ['Requisição', 'ou erro HTTP'],
    en: ['Request', 'or HTTP error'],
  },
  logger: {
    pt: ['Logger central', 'mascara cartão', 'e credenciais'],
    en: ['Central logger', 'masks card data', 'and credentials'],
  },
  log: { pt: ['Log', 'sem dado real'], en: ['Log', 'no real data'] },
  pullRequest: {
    pt: ['Pull request', 'arquivos de deploy'],
    en: ['Pull request', 'deployment files'],
  },
  credential: {
    pt: ['Credencial com', 'valor real?'],
    en: ['Credential with', 'a real value?'],
  },
  fails: { pt: ['O PR falha'], en: ['The PR fails'] },
  passes: { pt: ['O CI passa'], en: ['CI passes'] },
} satisfies Record<string, Lines>

const headings = {
  runtime: { pt: 'Em execução', en: 'At runtime' },
  ci: { pt: 'No CI', en: 'In CI' },
}

const answers = { yes: { pt: 'sim', en: 'yes' }, no: { pt: 'não', en: 'no' } }

/** The text equivalent of the diagram, shown as its caption. */
export const cardDataProtectionDescription: Localized = {
  pt: 'Dois pontos de controle. Em execução, uma requisição ou erro HTTP passa pelo logger central, que mascara cartão e credenciais antes de gravar: o log fica sem dado real. No CI, cada pull request que muda arquivos de deploy é verificado: se há credencial com valor real, o PR falha; se não, o CI passa.',
  en: 'Two control points. At runtime, a request or HTTP error goes through the central logger, which masks card data and credentials before writing: the log holds no real data. In CI, every pull request that changes deployment files is checked: if there is a credential with a real value, the PR fails; if not, CI passes.',
}

const width = 380
// The runtime row: three boxes, left to right.
const row = { y: 22, width: 104, height: 64, gap: 30 }
const rowMiddle = row.y + row.height / 2
const rowBoxes = [labels.request, labels.logger, labels.log].map(
  (lines, index) => ({ lines, x: 4 + index * (row.width + row.gap) }),
)
// The CI column, with the failing branch on the side.
const center = 130
const side = 312
const box = { width: 180, height: 48 }
const ciHeading = { y: 124 }
const pullRequest = { y: 134 }
const credential = { y: 250 }
const diamond = { halfWidth: 92, halfHeight: 36 }
const right = center + diamond.halfWidth
const fails = { y: credential.y - 20, width: 124, height: 40 }
const passes = { y: 322, height: 40 }
const height = passes.y + passes.height + 6

/**
 * Where card data and credentials are kept out (issue #60): the mask before the log and
 * the CI rule on a pull request. Not the company's architecture. Hidden from assistive
 * technology: the caption has the same content.
 */
export function CardDataProtectionDiagram({ lang }: { lang: Locale }) {
  const diamondTop = credential.y - diamond.halfHeight
  const diamondBottom = credential.y + diamond.halfHeight

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto w-full max-w-md"
      aria-hidden="true"
      data-case-diagram="card-data-protection"
    >
      <text x={4} y={12} className={noteClass}>
        {headings.runtime[lang]}
      </text>
      {rowBoxes.map(({ lines, x }, index) => (
        <g key={x}>
          <rect
            x={x}
            y={row.y}
            width={row.width}
            height={row.height}
            rx="6"
            className={boxClass}
          />
          <Label lines={lines[lang]} x={x + row.width / 2} y={row.y + 21} />
          {index < rowBoxes.length - 1 && (
            <Arrow
              d={`M${x + row.width} ${rowMiddle}H${x + row.width + row.gap - 6}`}
              x={x + row.width + row.gap}
              y={rowMiddle}
              to="right"
            />
          )}
        </g>
      ))}

      <text x={4} y={ciHeading.y} className={noteClass}>
        {headings.ci[lang]}
      </text>
      <rect
        x={center - box.width / 2}
        y={pullRequest.y}
        {...box}
        rx="6"
        className={boxClass}
      />
      <Label
        lines={labels.pullRequest[lang]}
        x={center}
        y={pullRequest.y + 21}
      />
      <Arrow
        d={`M${center} ${pullRequest.y + box.height}V${diamondTop - 6}`}
        x={center}
        y={diamondTop}
      />

      <Diamond cx={center} cy={credential.y} {...diamond} />
      <Label
        lines={labels.credential[lang]}
        x={center}
        y={credential.y - 3}
        allTitles
      />

      {/* A real value: the pull request fails. */}
      <Arrow
        d={`M${right} ${credential.y}H${side - fails.width / 2 - 6}`}
        x={side - fails.width / 2}
        y={credential.y}
        to="right"
      />
      <text x={right + 2} y={credential.y - 8} className={noteClass}>
        {answers.yes[lang]}
      </text>
      <rect
        x={side - fails.width / 2}
        y={fails.y}
        width={fails.width}
        height={fails.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.fails[lang]} x={side} y={fails.y + 24} />

      {/* No real value: CI passes. */}
      <Arrow
        d={`M${center} ${diamondBottom}V${passes.y - 6}`}
        x={center}
        y={passes.y}
      />
      <text x={center + 8} y={diamondBottom + 18} className={noteClass}>
        {answers.no[lang]}
      </text>
      <rect
        x={center - box.width / 2}
        y={passes.y}
        width={box.width}
        height={passes.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.passes[lang]} x={center} y={passes.y + 24} />
    </svg>
  )
}
