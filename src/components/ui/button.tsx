import type { ComponentProps } from 'react'

/** Exported for a control with its own layout: the "see more" of the cases. */
export const buttonVariants = {
  filled: 'bg-accent text-accent-fg underline-offset-4 hover:underline',
  outline:
    'border border-border-input hover:bg-surface motion-safe:transition-colors motion-safe:duration-150',
  // On a `surface` background, where the hover of `outline` would not show.
  outlineOnSurface:
    'border border-border-input hover:bg-bg motion-safe:transition-colors motion-safe:duration-150',
}

const sizes = {
  small: 'h-10 gap-1.5 px-3 text-sm',
  medium: 'h-10 gap-2 px-4 text-sm',
  large: 'h-11 px-5',
}

type Style = {
  variant: keyof typeof buttonVariants
  size: keyof typeof sizes
}

/** The classes alone, for a button that another component draws, such as a menu trigger. */
export function buttonClass({ variant, size }: Style) {
  return `inline-flex items-center rounded-md font-medium ${sizes[size]} ${buttonVariants[variant]}`
}

type LinkProps = ComponentProps<'a'> & { href: string }
type NativeButtonProps = ComponentProps<'button'> & { href?: undefined }

/**
 * A button, or a link that looks like one: with `href` it is an `<a>`, without it a
 * `<button>`. `className` is for margins and states, not for another look.
 */
export function Button({
  variant,
  size,
  className = '',
  ...props
}: Style & (LinkProps | NativeButtonProps)) {
  const classes = `${buttonClass({ variant, size })} ${className}`
  return props.href === undefined ? (
    <button {...props} className={classes} />
  ) : (
    <a {...props} className={classes} />
  )
}
