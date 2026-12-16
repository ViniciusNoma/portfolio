import type { Locale } from '@/app/[lang]/dictionaries'

/** Pieces shared by the decision-flow diagrams, coloured with palette tokens only. */

/** The lines of a label in each language. */
export type Lines = Record<Locale, readonly string[]>

export const boxClass = 'fill-surface stroke-border-input'
export const lineClass = 'fill-none stroke-text-muted'
export const titleClass = 'fill-text text-[12px] font-semibold'
export const noteClass = 'fill-text-muted text-[11px]'

type Direction = 'down' | 'up' | 'left' | 'right'

/** An arrowhead whose tip is at (x, y). */
export function Head({
  x,
  y,
  to = 'down',
}: {
  x: number
  y: number
  to?: Direction
}) {
  const points = {
    down: `${x - 4},${y - 7} ${x + 4},${y - 7} ${x},${y}`,
    up: `${x - 4},${y + 7} ${x + 4},${y + 7} ${x},${y}`,
    left: `${x + 7},${y - 4} ${x + 7},${y + 4} ${x},${y}`,
    right: `${x - 7},${y - 4} ${x - 7},${y + 4} ${x},${y}`,
  }[to]
  return <polygon points={points} className="fill-text-muted" />
}

/** An arrow along `d` whose head is at (x, y), pointing down unless `to` says otherwise. */
export function Arrow({
  d,
  x,
  y,
  to,
}: {
  d: string
  x: number
  y: number
  to?: Direction
}) {
  return (
    <g>
      <path d={d} className={lineClass} />
      <Head x={x} y={y} to={to} />
    </g>
  )
}

/** Centred lines of text; the first is the title, the rest are notes. */
export function Label({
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

export function Diamond({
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
