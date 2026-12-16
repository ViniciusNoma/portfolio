import type { Dictionary } from '@/app/[lang]/dictionaries'
import type { IconSlug } from '@/sections/stacks/icons'

export type StackCategory = keyof Dictionary['stacks']['categories']

/** `daily`: used at work or in projects in the last 12 months. */
export type StackLevel = 'daily' | 'usedBefore'

export type HexColor = `#${string}`

export type Stack = {
  name: string
  category: StackCategory
  level: StackLevel
  /** A qualifier shown under the name, from the dictionary's `stacks.details`. */
  detail?: keyof Dictionary['stacks']['details']
} & (
  | {
      slug: IconSlug
      /**
       * Brand colour on hover, one per theme: the official colour when it is at least 3:1
       * against `bg` and `surface`, otherwise a lighter or darker variant of it (issue #7).
       */
      color: { light: HexColor; dark: HexColor }
    }
  /** No logo in Simple Icons or Devicon: the name only. */
  | { slug: null; color: null }
)

/** Category order of the grid. */
export const stackCategories: readonly StackCategory[] = [
  'backend',
  'frontend',
  'messaging',
  'databases',
  'cloud',
  'observability',
  'testing',
  'ai',
]

/** The Used before stacks named on the closed line: the most relevant ones for backend roles. */
export const usedBeforePreview: readonly string[] = ['AWS', 'Kafka', 'Go']

/** The list confirmed in issue #7; every entry is in the experience notes. */
export const stacks: readonly Stack[] = [
  {
    name: 'Node.js',
    slug: 'nodedotjs',
    category: 'backend',
    level: 'daily',
    color: { light: '#5B994B', dark: '#5FA04E' },
  },
  {
    name: 'NestJS',
    slug: 'nestjs',
    category: 'backend',
    level: 'daily',
    color: { light: '#E0234E', dark: '#E0234E' },
  },
  {
    name: 'TypeScript',
    slug: 'typescript',
    category: 'backend',
    level: 'daily',
    color: { light: '#3178C6', dark: '#3178C6' },
  },
  {
    name: 'Express',
    slug: 'express',
    category: 'backend',
    level: 'usedBefore',
    color: { light: '#0A0A0A', dark: '#FFFFFF' },
  },
  {
    name: 'Go',
    slug: 'go',
    category: 'backend',
    level: 'usedBefore',
    color: { light: '#0099BE', dark: '#00ADD8' },
  },
  {
    name: 'PHP',
    slug: 'php',
    category: 'backend',
    level: 'usedBefore',
    color: { light: '#777BB4', dark: '#777BB4' },
  },
  {
    name: 'GraphQL',
    slug: 'graphql',
    category: 'backend',
    level: 'usedBefore',
    color: { light: '#E10098', dark: '#E10098' },
  },
  {
    name: 'React',
    slug: 'react',
    category: 'frontend',
    level: 'daily',
    color: { light: '#0596BE', dark: '#61DAFB' },
  },
  {
    name: 'Next.js',
    slug: 'nextdotjs',
    category: 'frontend',
    level: 'daily',
    color: { light: '#000000', dark: '#FFFFFF' },
  },
  {
    name: 'Vue',
    slug: 'vuedotjs',
    category: 'frontend',
    level: 'daily',
    color: { light: '#399E70', dark: '#4FC08D' },
  },
  {
    name: 'Nuxt',
    slug: 'nuxt',
    category: 'frontend',
    level: 'daily',
    color: { light: '#009F5E', dark: '#00DC82' },
  },
  {
    name: 'React Native',
    slug: 'react',
    category: 'frontend',
    level: 'usedBefore',
    color: { light: '#0596BE', dark: '#61DAFB' },
  },
  {
    name: 'Sass',
    slug: 'sass',
    category: 'frontend',
    level: 'usedBefore',
    color: { light: '#CC6699', dark: '#CC6699' },
  },
  {
    name: 'NATS',
    slug: 'natsdotio',
    category: 'messaging',
    level: 'daily',
    color: { light: '#1C95C8', dark: '#27AAE1' },
  },
  {
    name: 'Kafka',
    slug: 'apachekafka',
    category: 'messaging',
    level: 'usedBefore',
    color: { light: '#231F20', dark: '#FFFFFF' },
  },
  {
    name: 'AWS SQS',
    slug: null,
    category: 'messaging',
    level: 'usedBefore',
    color: null,
  },
  {
    name: 'PostgreSQL',
    slug: 'postgresql',
    category: 'databases',
    level: 'daily',
    color: { light: '#4169E1', dark: '#4169E1' },
  },
  {
    name: 'Redis',
    slug: 'redis',
    category: 'databases',
    level: 'daily',
    color: { light: '#FF4438', dark: '#FF4438' },
  },
  {
    name: 'MySQL',
    slug: 'mysql',
    category: 'databases',
    level: 'usedBefore',
    color: { light: '#4479A1', dark: '#4479A1' },
  },
  {
    name: 'MongoDB',
    slug: 'mongodb',
    category: 'databases',
    level: 'usedBefore',
    color: { light: '#459E46', dark: '#47A248' },
  },
  {
    name: 'Cassandra',
    slug: 'apachecassandra',
    category: 'databases',
    level: 'usedBefore',
    color: { light: '#1287B1', dark: '#1287B1' },
  },
  {
    name: 'Docker',
    slug: 'docker',
    category: 'cloud',
    level: 'daily',
    color: { light: '#6172FF', dark: '#6172FF' },
  },
  {
    name: 'GitHub Actions',
    slug: 'githubactions',
    category: 'cloud',
    level: 'daily',
    color: { light: '#2088FF', dark: '#2088FF' },
  },
  {
    name: 'Kubernetes',
    slug: 'kubernetes',
    category: 'cloud',
    level: 'daily',
    color: { light: '#326CE5', dark: '#326CE5' },
    detail: 'operationalUse',
  },
  {
    name: 'Vercel',
    slug: 'vercel',
    category: 'cloud',
    level: 'daily',
    color: { light: '#000000', dark: '#FFFFFF' },
  },
  {
    name: 'AWS',
    slug: 'amazonwebservices',
    category: 'cloud',
    level: 'usedBefore',
    color: { light: '#CC7A00', dark: '#FF9900' },
    detail: 'awsServices',
  },
  {
    name: 'Azure',
    slug: 'azure',
    category: 'cloud',
    level: 'usedBefore',
    color: { light: '#0089D6', dark: '#0089D6' },
  },
  {
    name: 'Grafana',
    slug: 'grafana',
    category: 'observability',
    level: 'daily',
    color: { light: '#EA6400', dark: '#F46800' },
  },
  {
    name: 'New Relic',
    slug: 'newrelic',
    category: 'observability',
    level: 'usedBefore',
    color: { light: '#11A05A', dark: '#1CE783' },
  },
  {
    name: 'AWS CloudWatch',
    slug: null,
    category: 'observability',
    level: 'usedBefore',
    color: null,
  },
  {
    name: 'OpenTelemetry',
    slug: 'opentelemetry',
    category: 'observability',
    level: 'usedBefore',
    color: { light: '#000000', dark: '#FFFFFF' },
  },
  {
    name: 'Vitest',
    slug: 'vitest',
    category: 'testing',
    level: 'daily',
    color: { light: '#00A34A', dark: '#00FF74' },
  },
  {
    name: 'Jest',
    slug: 'jest',
    category: 'testing',
    level: 'daily',
    color: { light: '#C21325', dark: '#CB1427' },
  },
  {
    name: 'Playwright',
    slug: 'playwright',
    category: 'testing',
    level: 'usedBefore',
    color: { light: '#2BA12F', dark: '#2EAD33' },
  },
  {
    name: 'React Testing Library',
    slug: 'testinglibrary',
    category: 'testing',
    level: 'usedBefore',
    color: { light: '#E33332', dark: '#E33332' },
  },
  {
    name: 'Testcontainers',
    slug: null,
    category: 'testing',
    level: 'usedBefore',
    color: null,
  },
  {
    name: 'Claude Code',
    slug: 'claudecode',
    category: 'ai',
    level: 'daily',
    color: { light: '#D7704F', dark: '#D97757' },
  },
  {
    name: 'Cursor',
    slug: 'cursor',
    category: 'ai',
    level: 'daily',
    color: { light: '#000000', dark: '#FFFFFF' },
  },
  {
    name: 'GitHub Copilot',
    slug: 'githubcopilot',
    category: 'ai',
    level: 'daily',
    color: { light: '#000000', dark: '#FFFFFF' },
  },
  {
    name: 'LangChain',
    slug: 'langchain',
    category: 'ai',
    level: 'usedBefore',
    color: { light: '#008EF9', dark: '#7FC8FF' },
  },
  {
    name: 'OpenAI',
    slug: null,
    category: 'ai',
    level: 'usedBefore',
    color: null,
  },
  {
    name: 'Pinecone',
    slug: null,
    category: 'ai',
    level: 'usedBefore',
    color: null,
  },
]
