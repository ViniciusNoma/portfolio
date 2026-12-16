import { Fragment, type CSSProperties } from 'react'

import type { Dictionary } from '@/app/[lang]/dictionaries'
import { ChevronDownIcon } from '@/components/ui/icons'
import {
  stacks,
  usedBeforePreview,
  type Stack,
  type StackLevel,
} from '@/content/stacks'

import { formatPreview } from './format-preview'
import { groupStacks } from './group-stacks'
import { icons } from './icons'

/**
 * Daily is always visible; Used before costs one line until opened. The disclosure is a native
 * `<details>`, so it works without JavaScript. The levels differ by more than colour
 * (WCAG 1.4.1): each one has its own heading, and its lists are named after it.
 */
export function Stacks({ dict }: { dict: Dictionary }) {
  return (
    <section
      id="stacks"
      aria-labelledby="stacks-title"
      className="mx-auto max-w-5xl scroll-mt-16 border-t border-border px-4 py-16 md:px-6 lg:py-24"
    >
      <h2 id="stacks-title" className="text-2xl font-semibold md:text-3xl">
        {dict.nav.stacks}
      </h2>

      <h3 className="mt-6 mb-4 text-lg font-semibold">{dict.stacks.daily}</h3>
      <StackRows level="daily" dict={dict} className="text-text" />

      <details className="group/used-before border-t border-border">
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md py-3 text-sm [&::-webkit-details-marker]:hidden">
          <h3 className="shrink-0 text-lg font-semibold">
            {dict.stacks.usedBefore}
          </h3>
          {/* Open, the rows below say the same. */}
          <span className="text-text-muted group-open/used-before:hidden">
            {formatPreview(
              usedBeforePreview,
              stacks.filter((stack) => stack.level === 'usedBefore').length,
              dict.stacks.usedBeforePreview,
            )}
          </span>
          <ChevronDownIcon className="size-4 shrink-0 text-text-muted group-open/used-before:rotate-180 motion-safe:transition-transform motion-safe:duration-150" />
        </summary>
        <StackRows level="usedBefore" dict={dict} className="text-text-muted" />
      </details>
    </section>
  )
}

/** One row per category that has stacks in this level. */
function StackRows({
  level,
  dict,
  className,
}: {
  level: StackLevel
  dict: Dictionary
  className: string
}) {
  return groupStacks(stacks, level).map(({ category, stacks }) => (
    <div
      key={category}
      data-stacks-category={category}
      className="grid gap-3 border-t border-border py-5 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-6 md:py-3"
    >
      <h4 className="font-medium">{dict.stacks.categories[category]}</h4>
      <ul
        data-stacks-level={level}
        aria-label={dict.stacks[level]}
        className={`flex flex-wrap items-center gap-x-5 gap-y-3 ${className}`}
      >
        {stacks.map((stack) => (
          <StackItem key={stack.name} stack={stack} dict={dict} />
        ))}
      </ul>
    </div>
  ))
}

function StackItem({ stack, dict }: { stack: Stack; dict: Dictionary }) {
  const icon = stack.slug && icons[stack.slug]
  // Brand colour on hover; Tailwind's `hover` only applies on devices that can hover.
  const style = stack.color
    ? ({
        '--stack-light': stack.color.light,
        '--stack-dark': stack.color.dark,
      } as CSSProperties)
    : undefined

  return (
    <li
      data-stack={stack.name}
      style={style}
      className="group flex items-center gap-2 text-sm [--stack-color:var(--stack-light)] dark:[--stack-color:var(--stack-dark)]"
    >
      {icon && (
        <svg
          aria-hidden
          viewBox={icon.viewBox}
          fill="currentColor"
          className="size-4 shrink-0 group-hover:text-(--stack-color) motion-safe:transition-colors motion-safe:duration-150"
        >
          <path d={icon.path} />
        </svg>
      )}
      <span>
        <BreakableName name={stack.name} />
        {stack.detail && (
          <span className="text-text-muted">
            {' '}
            ({dict.stacks.details[stack.detail]})
          </span>
        )}
      </span>
    </li>
  )
}

/**
 * Lets a one-word camel-case name such as "OpenTelemetry" wrap between its parts on narrow
 * screens. Names with spaces wrap at the spaces.
 */
function BreakableName({ name }: { name: string }) {
  if (name.includes(' ')) return name
  return name.split(/(?<=[a-z])(?=[A-Z])/).map((part, index) => (
    <Fragment key={part}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ))
}
