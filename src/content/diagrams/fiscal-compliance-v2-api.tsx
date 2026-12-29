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
  keep: {
    pt: ['Manter a v1 no ar', 'nada muda para os integrados'],
    en: ['Keep v1 running', 'integrated clients change nothing'],
  },
  release: {
    pt: ['Publicar a v2', 'com a nova opção de cálculo'],
    en: ['Release v2', 'with the new calculation option'],
  },
  follow: {
    pt: ['Acompanhar a v2', 'em produção'],
    en: ['Follow v2', 'in production'],
  },
  healthy: { pt: ['A v2 roda', 'sem erros?'], en: ['v2 runs', 'error-free?'] },
  wait: {
    pt: ['A v1 continua', 'as duas versões', 'seguem no ar'],
    en: ['v1 stays', 'both versions', 'keep running'],
  },
  retire: {
    pt: ['Desativar a v1', 'decisão do time'],
    en: ['Retire v1', "the team's decision"],
  },
} satisfies Record<string, Lines>

const answers = { yes: { pt: 'sim', en: 'yes' }, no: { pt: 'não', en: 'no' } }

/** The text equivalent of the diagram, shown as its caption. */
export const fiscalComplianceV2ApiDescription: Localized = {
  pt: 'Fluxo da decisão de migração. Primeiro, manter a v1 no ar: nada muda para os integrados. Depois, publicar a v2, com a nova opção de cálculo, e acompanhar a v2 em produção. Se a v2 roda sem erros, o passo seguinte é desativar a v1, uma decisão do time. Se não, a v1 continua: as duas versões seguem no ar, e o acompanhamento também.',
  en: "Flow of the migration decision. First, keep v1 running: integrated clients change nothing. Then release v2, with the new calculation option, and follow v2 in production. If v2 runs error-free, the next step is to retire v1, the team's decision. If not, v1 stays: both versions keep running, and v2 is still followed.",
}

const width = 380
const center = 130
const side = 312
const box = { width: 220, height: 48 }
const diamond = { halfWidth: 80, halfHeight: 36 }
const right = center + diamond.halfWidth
const keep = { y: 4 }
const release = { y: 84 }
const follow = { y: 164 }
const healthy = { y: 280 }
const wait = { y: 248, width: 124, height: 64 }
const retire = { y: 352 }
const height = retire.y + box.height + 6

/**
 * How the second API version replaced the first (issue #39). The migration decision, not
 * the company's architecture. Hidden from assistive technology: the caption has the same
 * content.
 */
export function FiscalComplianceV2ApiDiagram({ lang }: { lang: Locale }) {
  // Each step and where its arrow ends.
  const steps = [
    { y: keep.y, lines: labels.keep, next: release.y },
    { y: release.y, lines: labels.release, next: follow.y },
    {
      y: follow.y,
      lines: labels.follow,
      next: healthy.y - diamond.halfHeight,
    },
    { y: retire.y, lines: labels.retire, next: undefined },
  ]
  const bottom = healthy.y + diamond.halfHeight
  const followMiddle = follow.y + box.height / 2
  const followRight = center + box.width / 2

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto w-full max-w-md"
      aria-hidden="true"
      data-case-diagram="fiscal-compliance-v2-api"
    >
      {steps.map(({ y, lines, next }) => (
        <g key={y}>
          <rect
            x={center - box.width / 2}
            y={y}
            {...box}
            rx="6"
            className={boxClass}
          />
          <Label lines={lines[lang]} x={center} y={y + 21} />
          {next !== undefined && (
            <Arrow
              d={`M${center} ${y + box.height}V${next - 6}`}
              x={center}
              y={next}
            />
          )}
        </g>
      ))}

      <Diamond cx={center} cy={healthy.y} {...diamond} />
      <Label
        lines={labels.healthy[lang]}
        x={center}
        y={healthy.y - 3}
        allTitles
      />
      <Arrow
        d={`M${center} ${bottom}V${retire.y - 6}`}
        x={center}
        y={retire.y}
      />
      <text x={center + 8} y={bottom + 18} className={noteClass}>
        {answers.yes[lang]}
      </text>

      {/* Not yet: v1 stays, and v2 is still followed. */}
      <Arrow
        d={`M${right} ${healthy.y}H${side - wait.width / 2 - 6}`}
        x={side - wait.width / 2}
        y={healthy.y}
        to="right"
      />
      <text x={right + 2} y={healthy.y - 8} className={noteClass}>
        {answers.no[lang]}
      </text>
      <rect
        x={side - wait.width / 2}
        y={wait.y}
        width={wait.width}
        height={wait.height}
        rx="6"
        className={boxClass}
      />
      <Label lines={labels.wait[lang]} x={side} y={wait.y + 21} />
      <Arrow
        d={`M${side} ${wait.y}V${followMiddle}H${followRight + 6}`}
        x={followRight}
        y={followMiddle}
        to="left"
      />
    </svg>
  )
}
