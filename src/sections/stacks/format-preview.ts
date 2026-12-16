import type { Dictionary } from '@/app/[lang]/dictionaries'

/** "AWS, Kafka, Go and 19 more": some names, then how many of `total` are left. */
export function formatPreview(
  names: readonly string[],
  total: number,
  text: Dictionary['stacks']['usedBeforePreview'],
) {
  return text
    .replace('{names}', names.join(', '))
    .replace('{count}', String(total - names.length))
}
