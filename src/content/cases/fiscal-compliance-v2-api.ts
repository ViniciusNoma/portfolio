import {
  FiscalComplianceV2ApiDiagram,
  fiscalComplianceV2ApiDescription,
} from '../diagrams/fiscal-compliance-v2-api'

import type { CaseStudy } from './types'

export const fiscalComplianceV2Api: CaseStudy = {
  slug: 'fiscal-compliance-v2-api',
  title: {
    pt: 'Compliance fiscal: uma API v2 para evoluir sem quebrar quem já estava integrado',
    en: 'Fiscal compliance: a v2 API to evolve without breaking integrated clients',
  },
  company: { pt: 'Z.ro Global Payments', en: 'Z.ro Global Payments' },
  period: { pt: '2026', en: '2026' },
  summary: {
    pt: 'Uma nova opção de cálculo precisava chegar a um produto de compliance fiscal para um mercado regulado sem quebrar os clientes já integrados à API. Propus publicar uma segunda versão e manter a primeira no ar, para cada cliente migrar no próprio ritmo.',
    en: 'A new calculation option had to reach a fiscal compliance product for a regulated market without breaking the clients already integrated with the API. I proposed releasing a second version and keeping the first one running, so each client could migrate at its own pace.',
  },
  result: {
    text: {
      pt: 'A v2 rodou sem erros em produção, e o time então decidiu desativar a v1.',
      en: 'v2 ran without errors in production, and the team then decided to retire v1.',
    },
  },
  stack: [
    {
      name: 'Node.js · NestJS',
      role: {
        pt: 'a API e o recálculo',
        en: 'the API and the recalculation',
      },
    },
    {
      name: 'Vue.js · Nuxt',
      role: {
        pt: 'o portal do cliente',
        en: 'the client portal',
      },
    },
  ],
  constraint: {
    pt: [
      'O produto atende empresas de um mercado regulado: elas calculam o valor devido e geram a cobrança para pagar, pelo portal ou por uma API integrada aos próprios sistemas.',
      'Uma nova opção de cálculo precisava entrar nesse fluxo. Os clientes já integrados dependiam da API como ela era, e a mudança não podia quebrar essas integrações.',
    ],
    en: [
      'The product serves companies in a regulated market: they calculate the amount due and generate the charge to pay it, through the portal or through an API integrated with their own systems.',
      'A new calculation option had to enter that flow. The clients already integrated depended on the API as it was, and the change could not break those integrations.',
    ],
  },
  myPart: {
    pt: [
      'Propus a v2 e implementei a nova opção de cálculo na API e no portal do cliente.',
      'Também implementei o recálculo automático: quando a opção de cálculo muda, ele desconta o que já foi pago e substitui a cobrança anterior por uma nova, só com o restante. A cobrança antiga é invalidada, para o cliente não pagar o valor errado.',
      'No backoffice, criei a página de pagamentos realizados e melhorei a de status dos pagamentos.',
      'O cálculo principal já existia quando entrei, e parte do trabalho de pagamento da v2 foi feita em conjunto com o time.',
    ],
    en: [
      'I proposed v2 and built the new calculation option in the API and in the client portal.',
      'I also built the automatic recalculation: when the calculation option changes, it deducts what was already paid and replaces the previous charge with a new one for the remainder only. The old charge is invalidated, so the client does not pay the wrong amount.',
      'In the back office, I created the page of completed payments and improved the payment status page.',
      'The main calculation already existed when I joined, and part of the v2 payment work was done together with the team.',
    ],
  },
  decision: {
    options: {
      pt: [
        'Alterar a API existente, com todos os clientes integrados recebendo a mudança ao mesmo tempo.',
        'Publicar uma segunda versão com a nova opção e manter a primeira no ar.',
      ],
      en: [
        'Change the existing API, with every integrated client getting the change at the same time.',
        'Release a second version with the new option and keep the first one running.',
      ],
    },
    choice: {
      pt: 'Publicar a v2 e manter a v1 no ar durante a migração. A proposta foi minha, e o time adotou.',
      en: 'Release v2 and keep v1 running during the migration. The proposal was mine, and the team adopted it.',
    },
    why: {
      pt: [
        'Quem já estava integrado não precisava mudar nada no dia do lançamento: podia migrar aos poucos, no próprio ritmo.',
        'A v2 também pôde ser acompanhada em produção enquanto a v1 continuava no ar. Desativar a v1 virou uma decisão separada, tomada só depois de ver a v2 rodar sem erros.',
        'O custo é manter duas versões por um tempo. Por isso, desativar a v1 faz parte da migração.',
      ],
      en: [
        'Clients already integrated did not have to change anything on launch day: they could migrate gradually, at their own pace.',
        'v2 could also be followed in production while v1 kept running. Retiring v1 became a separate decision, made only after seeing v2 run without errors.',
        'The cost is maintaining two versions for a while. That is why retiring v1 is part of the migration.',
      ],
    },
  },
  outcome: {
    pt: [
      'A v2 foi acompanhada em produção e rodou sem erros. Com isso, o time decidiu desativar a v1.',
    ],
    en: [
      'v2 was followed in production and ran without errors. With that, the team decided to retire v1.',
    ],
  },
  diagram: {
    Svg: FiscalComplianceV2ApiDiagram,
    description: fiscalComplianceV2ApiDescription,
  },
}
