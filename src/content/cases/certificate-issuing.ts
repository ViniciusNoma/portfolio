import type { CaseStudy } from './types'

export const certificateIssuing: CaseStudy = {
  slug: 'certificate-issuing',
  title: {
    pt: 'Emissão de certificados: observabilidade primeiro, reescrita depois',
    en: 'Certificate issuing: observability first, then the rewrite',
  },
  company: { pt: 'StartSe', en: 'StartSe' },
  period: { pt: '2023', en: '2023' },
  summary: {
    pt: 'Emitir um certificado de conclusão de curso levava mais de 20 s e causava cerca de 10 incidentes por semana. Coloquei monitoramento nos pontos críticos para encontrar o gargalo e só depois reescrevi o fluxo de emissão.',
    en: 'Issuing a course completion certificate took over 20 s and caused about 10 incidents a week. I added monitoring at the critical points to find the bottleneck, and only then rewrote the issuing flow.',
  },
  result: {
    text: {
      pt: 'Os incidentes caíram de cerca de 10 para 1 por semana (−90%).',
      en: 'Incidents fell from about 10 to 1 a week (−90%).',
    },
    highlight: {
      value: '400 ms',
      label: {
        pt: 'por emissão, antes mais de 20\u00a0s',
        en: 'per certificate, down from over 20\u00a0s',
      },
    },
  },
  stack: [
    {
      name: 'NestJS',
      role: {
        pt: 'o novo fluxo de emissão',
        en: 'the new issuing flow',
      },
    },
    {
      name: 'AWS Lambda · S3',
      role: {
        pt: 'a base serverless do fluxo',
        en: 'the serverless base of the flow',
      },
    },
    {
      name: 'Redis',
      role: { pt: 'cache', en: 'cache' },
    },
    {
      name: 'PostgreSQL',
      role: {
        pt: 'consultas analisadas com EXPLAIN ANALYZE',
        en: 'queries analysed with EXPLAIN ANALYZE',
      },
    },
    {
      name: 'Next.js',
      role: {
        pt: 'a página, renderizada no servidor (SSR)',
        en: 'the page, rendered on the server (SSR)',
      },
    },
    {
      name: 'New Relic',
      role: {
        pt: 'monitoramento dos pontos críticos',
        en: 'monitoring of the critical points',
      },
    },
    {
      name: 'Vitest',
      role: {
        pt: 'testes das regras de emissão',
        en: 'tests of the issuing rules',
      },
    },
  ],
  constraint: {
    pt: [
      'A emissão do certificado de conclusão de curso era um fluxo legado que levava mais de 20 s e causava cerca de 10 incidentes por semana, com erro HTTP 500.',
      'As regras de conclusão variavam por tipo de curso.',
    ],
    en: [
      'Issuing a course completion certificate was a legacy flow that took over 20 s and caused about 10 incidents a week, with HTTP 500 errors.',
      'The completion rules varied by course type.',
    ],
  },
  myPart: {
    pt: [
      'Coloquei monitoramento nos pontos críticos, analisei as consultas ao banco e reescrevi o fluxo de emissão em NestJS serverless, com cache e a página renderizada no servidor.',
      'Refinei as regras de conclusão com os gestores e modelei cada tipo de curso com a sua própria estratégia (Factory e Strategy).',
      'Também criei alertas no Slack e por e-mail, testes para as regras de emissão e mensagens de erro claras, que dizem ao aluno o que falta, como aulas e provas pendentes.',
    ],
    en: [
      'I added monitoring at the critical points, analysed the database queries and rewrote the issuing flow in serverless NestJS, with a cache and the page rendered on the server.',
      'I refined the completion rules with the managers and modelled each course type with its own strategy (Factory and Strategy).',
      'I also set up alerts on Slack and by email, tests for the issuing rules and clear error messages that tell students what is missing, such as pending lessons and exams.',
    ],
  },
  decision: {
    options: {
      pt: [
        'Reescrever o fluxo legado direto.',
        'Colocar observabilidade primeiro, encontrar o gargalo e só depois reescrever.',
      ],
      en: [
        'Rewrite the legacy flow straight away.',
        'Add observability first, find the bottleneck and only then rewrite.',
      ],
    },
    choice: {
      pt: 'Observabilidade primeiro, reescrita depois.',
      en: 'Observability first, then the rewrite.',
    },
    why: {
      pt: [
        'Sem medir, a reescrita partiria de um palpite e poderia levar o mesmo gargalo para o código novo. Com o monitoramento, ela partiu do que os dados mostravam.',
        'O New Relic mostrou que o tempo se perdia em várias chamadas à API antiga, que calculava cada dado na hora, e o EXPLAIN ANALYZE confirmou consultas lentas no banco. A origem era a regra de conclusão, que ficava no frontend: para decidir se o aluno podia emitir o certificado, a tela precisava buscar presença, notas e progresso separadamente. Levei a regra para um único endpoint, que lê esses dados já calculados.',
        'Com uma estratégia por tipo de curso, uma regra nova não mexe nas outras, e cada uma pode ser testada sozinha.',
      ],
      en: [
        'Without measuring, the rewrite would start from a guess and could carry the same bottleneck into the new code. With monitoring, it started from what the data showed.',
        'New Relic showed that the time was lost in several calls to the legacy API, which computed each piece of data on the fly, and EXPLAIN ANALYZE confirmed slow database queries. The root cause was that the completion rules lived in the frontend: to decide whether a student could get the certificate, the page had to fetch attendance, grades and progress separately. I moved the rules to a single endpoint that reads this data precomputed.',
        'With one strategy per course type, a new rule does not touch the others, and each one can be tested on its own.',
      ],
    },
  },
  outcome: {
    pt: [
      'A emissão passou de mais de 20 s para 400 ms, e os incidentes caíram de cerca de 10 para 1 por semana (−90%).',
      'Os números foram acompanhados em produção por pelo menos um trimestre.',
    ],
    en: [
      'Issuing went from over 20 s to 400 ms, and incidents fell from about 10 to 1 a week (−90%).',
      'The numbers were tracked in production for at least one quarter.',
    ],
  },
}
