import { Fragment, type CSSProperties } from 'react'

import type { Dictionary } from '@/app/[lang]/dictionaries'
import { stacks, type Stack } from '@/content/stacks'

import { groupStacks } from './group-stacks'
import { icons } from './icons'

const subheading =
  'text-xs font-semibold tracking-wide text-text-muted uppercase'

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

      <div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
        {groupStacks(stacks).map(({ category, groups }) => (
          <div key={category} data-stacks-category={category}>
            <h3 className="border-b border-border pb-2 font-semibold">
              {dict.stacks.categories[category]}
            </h3>
            {groups.map(({ level, stacks }) => (
              <div key={level} data-stacks-level={level} className="mt-5">
                <h4 className={subheading}>{dict.stacks[level]}</h4>
                <ul
                  className={`mt-3 grid grid-cols-4 gap-x-2 gap-y-4 lg:grid-cols-2 ${
                    level === 'daily' ? 'text-text' : 'text-text-muted'
                  }`}
                >
                  {stacks.map((stack) => (
                    <StackItem key={stack.name} stack={stack} dict={dict} />
                  ))}
                </ul>
              </div>
            ))}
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
      className="group flex flex-col items-center gap-2 text-center [--stack-color:var(--stack-light)] dark:[--stack-color:var(--stack-dark)]"
    >
      {icon ? (
        <svg
          aria-hidden
          viewBox={icon.viewBox}
          fill="currentColor"
          className="size-8 group-hover:text-(--stack-color) motion-safe:transition-colors motion-safe:duration-150"
        >
          <path d={icon.path} />
        </svg>
      ) : (
        // Keeps the name in line with the names under a logo.
        <span aria-hidden className="size-8" />
      )}
      <span className="text-xs leading-tight">
        <BreakableName name={stack.name} />
        {stack.detail && (
          <span className="mt-0.5 block text-text-muted">
            ({dict.stacks.details[stack.detail]})
          </span>
        )}
      </span>
    </li>
  )
}

/**
 * Lets a one-word camel-case name such as "OpenTelemetry" wrap between its parts on narrow
 * grids. Names with spaces wrap at the spaces.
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
