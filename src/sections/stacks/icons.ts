import {
  siApachecassandra,
  siApachekafka,
  siClaudecode,
  siCursor,
  siDocker,
  siExpress,
  siGithubactions,
  siGithubcopilot,
  siGo,
  siGrafana,
  siGraphql,
  siJest,
  siKubernetes,
  siLangchain,
  siMongodb,
  siMysql,
  siNatsdotio,
  siNestjs,
  siNewrelic,
  siNextdotjs,
  siNodedotjs,
  siNuxt,
  siOpentelemetry,
  siPhp,
  siPostgresql,
  siReact,
  siRedis,
  siSass,
  siTestinglibrary,
  siTypescript,
  siVercel,
  siVitest,
  siVuedotjs,
  type SimpleIcon,
} from 'simple-icons'

import { deviconIcons } from './devicon'

export interface StackIcon {
  /** Brand name, as the icon set writes it. */
  title: string
  /** Official brand colour, without `#`. */
  hex: string
  viewBox: string
  /** A single path, drawn in `currentColor`. */
  path: string
  source: 'simple-icons' | 'devicon'
}

const fromSimpleIcons = ({ title, hex, path }: SimpleIcon): StackIcon => ({
  title,
  hex,
  viewBox: '0 0 24 24',
  path,
  source: 'simple-icons',
})

/** Every logo of the Stacks section, keyed by its slug in Simple Icons or Devicon. */
export const icons = {
  apachecassandra: fromSimpleIcons(siApachecassandra),
  apachekafka: fromSimpleIcons(siApachekafka),
  claudecode: fromSimpleIcons(siClaudecode),
  cursor: fromSimpleIcons(siCursor),
  docker: fromSimpleIcons(siDocker),
  express: fromSimpleIcons(siExpress),
  githubactions: fromSimpleIcons(siGithubactions),
  githubcopilot: fromSimpleIcons(siGithubcopilot),
  go: fromSimpleIcons(siGo),
  grafana: fromSimpleIcons(siGrafana),
  graphql: fromSimpleIcons(siGraphql),
  jest: fromSimpleIcons(siJest),
  kubernetes: fromSimpleIcons(siKubernetes),
  langchain: fromSimpleIcons(siLangchain),
  mongodb: fromSimpleIcons(siMongodb),
  mysql: fromSimpleIcons(siMysql),
  natsdotio: fromSimpleIcons(siNatsdotio),
  nestjs: fromSimpleIcons(siNestjs),
  newrelic: fromSimpleIcons(siNewrelic),
  nextdotjs: fromSimpleIcons(siNextdotjs),
  nodedotjs: fromSimpleIcons(siNodedotjs),
  nuxt: fromSimpleIcons(siNuxt),
  opentelemetry: fromSimpleIcons(siOpentelemetry),
  php: fromSimpleIcons(siPhp),
  postgresql: fromSimpleIcons(siPostgresql),
  react: fromSimpleIcons(siReact),
  redis: fromSimpleIcons(siRedis),
  sass: fromSimpleIcons(siSass),
  testinglibrary: fromSimpleIcons(siTestinglibrary),
  typescript: fromSimpleIcons(siTypescript),
  vercel: fromSimpleIcons(siVercel),
  vitest: fromSimpleIcons(siVitest),
  vuedotjs: fromSimpleIcons(siVuedotjs),
  amazonwebservices: { ...deviconIcons.amazonwebservices, source: 'devicon' },
  azure: { ...deviconIcons.azure, source: 'devicon' },
  playwright: { ...deviconIcons.playwright, source: 'devicon' },
} satisfies Record<string, StackIcon>

export type IconSlug = keyof typeof icons
