import { Fragment, type CSSProperties } from 'react'

import type { Dictionary } from '@/app/[lang]/dictionaries'
import { stacks, type Stack, type StackLevel } from '@/content/stacks'

import { groupStacks } from './group-stacks'
import { icons } from './icons'

/**
 * Daily and Used before differ by more than colour (WCAG 1.4.1): Used before comes after a
 * divider, and each group is a list named after its level.
 */
const levelStyle: Record<StackLevel, string> = {
  daily: 'text-text',
  usedBefore: 'border-l border-border-input pl-4 text-text-muted',
}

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

      <ul
        data-stacks-legend
        aria-label={dict.stacks.legend}
        className="mt-6 flex flex-wrap gap-y-2 text-sm"
      >
        {(['daily', 'usedBefore'] as const).map((level) => (
          <li key={level} className={`pr-4 ${levelStyle[level]}`}>
            {dict.stacks[level]}
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {groupStacks(stacks).map(({ category, groups }) => (
          <div
            key={category}
            data-stacks-category={category}
            className="grid gap-3 border-t border-border py-5 md:grid-cols-[10rem_minmax(0,1fr)] md:gap-6"
          >
            <h3 className="font-semibold">
              {dict.stacks.categories[category]}
            </h3>
            <div className="flex flex-wrap gap-y-3">
              {groups.map(({ level, stacks }) => (
                <ul
                  key={level}
                  data-stacks-level={level}
                  aria-label={dict.stacks[level]}
                  className={`flex flex-wrap gap-x-5 gap-y-3 pr-5 ${levelStyle[level]}`}
                >
                  {stacks.map((stack) => (
                    <StackItem key={stack.name} stack={stack} dict={dict} />
                  ))}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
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
