import type { Locale } from '@/app/[lang]/dictionaries'
import type { CaseStudy } from '@/content/cases'

/**
 * Placeholder cases for the tests: the real ones arrive with issues #40, #35 and #39. The
 * e2e build swaps `@/content/cases` for this file (`E2E_CASES_FIXTURE` in next.config.ts);
 * unit tests use it through `vi.mock`. Not facts: never copy these texts into the site.
 */
const paragraphs = (pt: string, en: string) => ({ pt: [pt], en: [en] })

function FixtureDiagram({ lang }: { lang: Locale }) {
  const labels = lang === 'pt' ? ['Entrada', 'Saída'] : ['Input', 'Output']
  return (
    <svg viewBox="0 0 320 80" className="w-full max-w-sm" aria-hidden="true">
      <rect
        x="1"
        y="20"
        width="110"
        height="40"
        rx="6"
        className="fill-surface stroke-border"
      />
      <text x="56" y="45" textAnchor="middle" className="fill-text text-sm">
        {labels[0]}
      </text>
      <path d="M115 40h86" className="stroke-accent" strokeWidth="2" />
      <rect
        x="205"
        y="20"
        width="110"
        height="40"
        rx="6"
        className="fill-surface stroke-border"
      />
      <text x="260" y="45" textAnchor="middle" className="fill-text text-sm">
        {labels[1]}
      </text>
    </svg>
  )
}

const written: readonly CaseStudy[] = [
  {
    slug: 'fixture-alpha',
    title: { pt: 'Caso de teste Alfa', en: 'Fixture case Alpha' },
    company: { pt: 'Empresa Exemplo', en: 'Example Company' },
    period: { pt: '2024 – 2025', en: '2024 – 2025' },
    summary: {
      pt: 'Primeira frase do resumo de teste. Segunda frase do resumo de teste.',
      en: 'First sentence of the fixture summary. Second sentence of the fixture summary.',
    },
    result: {
      text: {
        pt: 'Resultado de teste em uma linha.',
        en: 'One-line fixture result.',
      },
      highlight: {
        value: '42',
        label: { pt: 'unidades de teste', en: 'fixture units' },
      },
    },
    stack: [
      {
        name: 'Tool A',
        role: {
          pt: 'papel de teste da ferramenta A',
          en: 'fixture role of tool A',
        },
      },
      {
        name: 'Tool B',
        role: {
          pt: 'papel de teste da ferramenta B',
          en: 'fixture role of tool B',
        },
      },
      // More than three, so the compact card has a "+N" tag.
      ...['Tool B2', 'Tool B3', 'Tool B4'].map((name) => ({
        name,
        role: { pt: 'papel de teste', en: 'fixture role' },
      })),
    ],
    constraint: paragraphs('Restrição de teste.', 'Fixture constraint.'),
    myPart: paragraphs('Minha parte de teste.', 'Fixture part.'),
    decision: {
      options: {
        pt: ['Opção de teste um', 'Opção de teste dois'],
        en: ['Fixture option one', 'Fixture option two'],
      },
      choice: { pt: 'Opção de teste dois.', en: 'Fixture option two.' },
      why: paragraphs('Motivo de teste.', 'Fixture reason.'),
    },
    outcome: paragraphs('Resultado em produção de teste.', 'Fixture outcome.'),
    diagram: {
      Svg: FixtureDiagram,
      description: {
        pt: 'Diagrama de teste: a entrada vai para a saída.',
        en: 'Fixture diagram: the input goes to the output.',
      },
    },
  },
  {
    slug: 'fixture-beta',
    title: { pt: 'Caso de teste Beta', en: 'Fixture case Beta' },
    company: { pt: 'Outra Empresa Exemplo', en: 'Another Example Company' },
    period: { pt: '2022 – 2023', en: '2022 – 2023' },
    summary: {
      pt: 'Resumo de teste do caso Beta. Ele também tem duas frases.',
      en: 'Fixture summary of case Beta. It has two sentences as well.',
    },
    result: {
      text: {
        pt: 'Resultado de teste do Beta.',
        en: 'Fixture result of Beta.',
      },
    },
    stack: [
      {
        name: 'Tool C',
        role: {
          pt: 'papel de teste da ferramenta C',
          en: 'fixture role of tool C',
        },
      },
    ],
    constraint: paragraphs(
      'Restrição de teste do Beta.',
      'Fixture constraint of Beta.',
    ),
    myPart: paragraphs(
      'Minha parte de teste do Beta.',
      'Fixture part of Beta.',
    ),
    decision: {
      options: {
        pt: ['Opção Beta um', 'Opção Beta dois'],
        en: ['Beta option one', 'Beta option two'],
      },
      choice: { pt: 'Opção Beta um.', en: 'Beta option one.' },
      why: paragraphs('Motivo de teste do Beta.', 'Fixture reason of Beta.'),
    },
    outcome: paragraphs(
      'Resultado de teste do Beta em produção.',
      'Fixture outcome of Beta.',
    ),
    limits: paragraphs('Limite de teste do Beta.', 'Fixture limit of Beta.'),
  },
]

/** Beta under another name: more than four cases, so the home page has its "see more". */
const extra = (name: string): CaseStudy => ({
  ...written[1]!,
  slug: `fixture-${name.toLowerCase()}`,
  title: { pt: `Caso de teste ${name}`, en: `Fixture case ${name}` },
})

export const cases: readonly CaseStudy[] = [
  ...written,
  ...['Gamma', 'Delta', 'Epsilon', 'Zeta'].map(extra),
]
