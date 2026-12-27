import type { ComponentType } from 'react'

import type { Locale } from '@/app/[lang]/dictionaries'

import {
  CardDataProtectionDiagram,
  cardDataProtectionDescription,
} from './diagrams/card-data-protection'
import {
  FiscalComplianceV2ApiDiagram,
  fiscalComplianceV2ApiDescription,
} from './diagrams/fiscal-compliance-v2-api'
import {
  LatamPaymentRailsDiagram,
  latamPaymentRailsDescription,
} from './diagrams/latam-payment-rails'
import {
  WebhookIdempotencyDiagram,
  webhookIdempotencyDescription,
} from './diagrams/webhook-idempotency'
import type { Localized } from './projects'

/** Paragraphs of text in each language. */
export type LocalizedParagraphs = Record<Locale, readonly string[]>

/** A technical case study: a card on the home page and a page of its own. */
export type CaseStudy = {
  /** URL segment, the same in both languages: `/pt/cases/<slug>`, `/en/cases/<slug>`. */
  slug: string
  title: Localized
  company: Localized
  period: Localized
  /** Two sentences, on the card. */
  summary: Localized
  /** One line; `highlight` is an optional number, such as `{ value: '~20', label: … }`. */
  result: { text: Localized; highlight?: { value: string; label: Localized } }
  /** Each technology with the role it played in the flow. */
  stack: readonly { name: string; role: Localized }[]
  /** What was the constraint. */
  constraint: LocalizedParagraphs
  /** What I did or led; says so when a part was someone else's work. */
  myPart: LocalizedParagraphs
  /** The options considered, the choice and why. */
  decision: {
    options: LocalizedParagraphs
    choice: Localized
    why: LocalizedParagraphs
  }
  /** What changed in production. */
  outcome: LocalizedParagraphs
  /** What the solution did not cover, told plainly. */
  limits?: LocalizedParagraphs
  /** Inline SVG with the palette tokens, and its equivalent text. */
  diagram?: { Svg: ComponentType<{ lang: Locale }>; description: Localized }
}

/**
 * Case studies, in the order of the home page (issue #33, reordered in #56; texts in #40,
 * #35, #39, #60 and #61). Every fact and number comes from the owner's notes. While the list is
 * empty, the Cases section and its header link are hidden and there is no case page.
 */
export const cases: readonly CaseStudy[] = [
  {
    slug: 'latam-payment-rails',
    title: {
      pt: 'Transferência bancária na América Latina: lançamento em etapas com fallback',
      en: 'Bank transfers in Latin America: a staged launch with fallback',
    },
    company: { pt: 'Z.ro Global Payments', en: 'Z.ro Global Payments' },
    period: { pt: '2025', en: '2025' },
    summary: {
      pt: 'Comecei e construí a base de um serviço de transferência bancária (pay-in e payout) para países da América Latina, com os provedores de pagamento atrás de uma interface única. Também propus um lançamento em etapas, começando pelos mercados de menor volume, para reduzir o risco para os clientes.',
      en: 'I started a bank transfer service (pay-in and payout) for Latin American countries and built its base, with the payment providers behind one interface. I also proposed a staged launch, starting with the lower-volume markets, to reduce the risk for clients.',
    },
    result: {
      text: {
        pt: 'Os erros do lançamento foram encontrados e corrigidos antes que algum cliente abrisse ticket.',
        en: 'Launch issues were found and fixed before any client opened a ticket.',
      },
    },
    stack: [
      {
        name: 'Node.js · NestJS',
        role: {
          pt: 'o serviço, em Clean Architecture',
          en: 'the service, in Clean Architecture',
        },
      },
      {
        name: 'PostgreSQL',
        role: {
          pt: 'as transações de pay-in e payout, em tabelas particionadas',
          en: 'pay-in and payout transactions, in partitioned tables',
        },
      },
      {
        name: 'Redis',
        role: {
          pt: 'cache das transações',
          en: 'cache of the transactions',
        },
      },
      {
        name: 'NATS',
        role: {
          pt: 'eventos do fluxo de pagamento',
          en: 'events of the payment flow',
        },
      },
      {
        name: 'Grafana',
        role: {
          pt: 'monitoramento e alertas do lançamento',
          en: 'monitoring and alerts during the launch',
        },
      },
    ],
    constraint: {
      pt: [
        'A empresa é uma PayFac que opera em vários países da América Latina, com uma integração única para o merchant. Ela precisava de um serviço novo de transferência bancária, com pay-in e payout, em mais de um país e com mais de um provedor de pagamento atendendo os mesmos países.',
        'A proposta inicial era lançar primeiro nos países com os maiores clientes. E a falha de um provedor não podia derrubar o pagamento.',
      ],
      en: [
        'The company is a PayFac that operates in several Latin American countries, with a single integration for the merchant. It needed a new bank transfer service, for pay-in and payout, in more than one country and with more than one payment provider serving the same countries.',
        'The first plan was to launch in the countries with the largest clients. And one provider failing could not take the payment down.',
      ],
    },
    myPart: {
      pt: [
        'Comecei o serviço e construí a base: a estrutura em Clean Architecture, as entidades de pay-in e payout, a integração com o primeiro provedor, o roteamento entre provedores e o recebimento das notificações de status (webhooks) com as transições de estado.',
        'Também tornei a criação idempotente: se o merchant repete a requisição com o mesmo id, recebe a transação que já existe.',
        'No lançamento, testei o fluxo com o QA, adicionei logs em pontos estratégicos e resolvi dúvidas de contrato e de negócio direto com os provedores.',
        'Outros devs do time fizeram partes do serviço, como o tratamento de erro do payout e a liquidação.',
      ],
      en: [
        'I started the service and built its base: the Clean Architecture structure, the pay-in and payout entities, the integration with the first provider, the routing between providers and the status notifications (webhooks) with the state transitions.',
        'I also made creation idempotent: if the merchant repeats a request with the same id, it gets the transaction that already exists.',
        'For the launch, I tested the flow with QA, added logs at strategic points and settled contract and business questions directly with the providers.',
        'Other developers on the team built parts of the service, such as payout error handling and settlement.',
      ],
    },
    decision: {
      options: {
        pt: [
          'Lançar primeiro nos países com os maiores clientes.',
          'Lançar primeiro nos países com clientes menores e menos transações, onde dois provedores permitiam fallback, e expandir depois.',
        ],
        en: [
          'Launch first in the countries with the largest clients.',
          'Launch first in the countries with smaller clients and fewer transactions, where two providers allowed fallback, and expand later.',
        ],
      },
      choice: {
        pt: 'Lançar em etapas, começando pelos mercados de menor volume, com os provedores atrás de uma interface única e fallback no pay-in. Propus essa opção e convenci o PM.',
        en: 'A staged launch, starting with the lower-volume markets, with the providers behind one interface and fallback on pay-in. I proposed this option and convinced the PM.',
      },
      why: {
        pt: [
          'Com clientes menores e menos transações, qualquer problema teria impacto limitado, e o serviço seria validado em produção antes da expansão.',
          'Com a interface única, adicionar ou trocar um provedor não mexe nas regras de negócio. O roteamento segue uma ordem de prioridade configurável: se a chamada a um provedor falha, o serviço tenta o próximo.',
          'Um timeout não garante que o primeiro provedor deixou de criar a ordem de pagamento. No pay-in, esse risco é baixo: o merchant só recebe o link do provedor que respondeu, e a outra ordem expira se não for paga.',
          'O país seguinte só foi ligado depois que os primeiros ficaram estáveis, com os mesmos provedores e o mesmo fluxo.',
        ],
        en: [
          'With smaller clients and fewer transactions, any problem would have a limited impact, and the service would be validated in production before expanding.',
          'With one interface, adding or swapping a provider does not touch the business rules. Routing follows a configurable priority order: if the call to one provider fails, the service tries the next one.',
          'A timeout does not guarantee that the first provider did not create the payment order. On pay-in, that risk is low: the merchant only receives the link from the provider that responded, and the other order expires if it is not paid.',
          'The next country was switched on only after the first ones were stable, with the same providers and the same flow.',
        ],
      },
    },
    outcome: {
      pt: [
        'Os primeiros países entraram em produção com o monitoramento ligado, e os alertas caíram nas primeiras semanas. Mais da metade eram falsos positivos, e ajustei a verificação; os erros reais nas notificações de status eu corrigia em até um dia.',
        'Os erros foram encontrados e corrigidos antes que algum cliente abrisse ticket, e a expansão seguinte usou o mesmo fluxo.',
      ],
      en: [
        'The first countries went live with monitoring in place, and alerts fell within the first weeks. More than half were false positives, and I adjusted the check; real errors in status notifications I fixed within a day.',
        'Issues were found and fixed before any client opened a ticket, and the next expansion used the same flow.',
      ],
    },
    diagram: {
      Svg: LatamPaymentRailsDiagram,
      description: latamPaymentRailsDescription,
    },
  },
  {
    slug: 'webhook-idempotency',
    title: {
      pt: 'Idempotência de webhooks: duas barreiras para não processar o mesmo pagamento duas vezes',
      en: 'Webhook idempotency: two barriers against processing the same payment twice',
    },
    company: { pt: 'Z.ro Global Payments', en: 'Z.ro Global Payments' },
    period: { pt: '2026', en: '2026' },
    summary: {
      pt: 'Uma notificação de pagamento pode chegar mais de uma vez, e até ao mesmo tempo. Projetei e implementei a deduplicação na aplicação, com duas barreiras independentes: uma contra o processamento simultâneo e outra no banco de dados.',
      en: 'A payment notification can arrive more than once, even at the same time. I designed and built the deduplication in the application, with two independent barriers: one against concurrent processing and one in the database.',
    },
    result: {
      text: {
        pt: 'Uma notificação repetida é reconhecida e registrada como duplicada, em vez de ser processada de novo.',
        en: 'A repeated notification is recognized and recorded as a duplicate instead of being processed again.',
      },
    },
    stack: [
      {
        name: 'Node.js · NestJS',
        role: {
          pt: 'o serviço que recebe as notificações',
          en: 'the service that receives the notifications',
        },
      },
      {
        name: 'Redis',
        role: {
          pt: 'a barreira contra o processamento simultâneo',
          en: 'the barrier against concurrent processing',
        },
      },
      {
        name: 'PostgreSQL',
        role: {
          pt: 'a barreira que recusa o registro duplicado',
          en: 'the barrier that rejects a duplicate record',
        },
      },
    ],
    constraint: {
      pt: [
        'Em pagamentos, o provedor avisa por webhook quando o status de uma transação muda. A mesma notificação pode chegar mais de uma vez, e as cópias podem chegar ao mesmo tempo.',
        'Processar uma notificação duas vezes não podia mudar o resultado.',
      ],
      en: [
        'In payments, the provider sends a webhook when the status of a transaction changes. The same notification can arrive more than once, and the copies can arrive at the same time.',
        'Processing a notification twice could not change the result.',
      ],
    },
    myPart: {
      pt: [
        'Projetei e implementei a deduplicação: a barreira contra o processamento simultâneo, a barreira no banco de dados e o registro da notificação repetida como duplicada.',
        'Também escrevi os testes, incluindo o cenário de concorrência, em que cópias da mesma notificação chegam juntas.',
      ],
      en: [
        'I designed and built the deduplication: the barrier against concurrent processing, the barrier in the database and the recording of a repeated notification as a duplicate.',
        'I also wrote the tests, including the concurrency scenario, where copies of the same notification arrive together.',
      ],
    },
    decision: {
      options: {
        pt: [
          'Uma barreira só: impedir o processamento simultâneo ou recusar a duplicata no banco de dados.',
          'Duas barreiras independentes, uma de cada tipo.',
        ],
        en: [
          'A single barrier: either stop concurrent processing or reject the duplicate in the database.',
          'Two independent barriers, one of each kind.',
        ],
      },
      choice: {
        pt: 'Garantir a idempotência na aplicação, com as duas barreiras.',
        en: 'Guarantee idempotency in the application, with both barriers.',
      },
      why: {
        pt: [
          'Só verificar se a notificação já existe não basta: duas cópias que chegam juntas podem fazer a verificação antes que uma delas seja registrada. A primeira barreira deixa passar uma cópia por vez: a outra espera e, na sua vez, encontra a notificação já registrada.',
          'Mas uma trava é temporária e, sozinha, não é uma garantia permanente. A regra no banco de dados é: ela recusa a duplicata mesmo que a primeira barreira falhe.',
          'Só o banco também não seria o ideal: toda disputa entre cópias simultâneas viraria um conflito na hora de gravar. Com a primeira barreira, esse conflito é a exceção. O custo é ter mais uma peça no fluxo e tratar a recusa do banco como cópia já recebida, não como erro.',
        ],
        en: [
          'Checking whether the notification already exists is not enough: two copies that arrive together can both check before either one is recorded. The first barrier lets one copy through at a time: the other waits and, on its turn, finds the notification already recorded.',
          'But a lock is temporary and, on its own, not a permanent guarantee. The rule in the database is: it rejects the duplicate even if the first barrier fails.',
          'The database alone would not be ideal either: every race between simultaneous copies would become a conflict at write time. With the first barrier, that conflict is the exception. The cost is one more piece in the flow, and having to treat the rejection from the database as a copy already received, not as an error.',
        ],
      },
    },
    outcome: {
      pt: [
        'Uma notificação repetida é reconhecida e registrada como duplicada, em vez de ser processada de novo.',
      ],
      en: [
        'A repeated notification is recognized and recorded as a duplicate instead of being processed again.',
      ],
    },
    diagram: {
      Svg: WebhookIdempotencyDiagram,
      description: webhookIdempotencyDescription,
    },
  },
  {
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
  },
  {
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
  },
  {
    slug: 'card-data-protection',
    title: {
      pt: 'Proteção de dados de cartão: um ponto central e uma regra no CI para a certificação PCI DSS',
      en: 'Card data protection: one central point and a CI rule for the PCI DSS certification',
    },
    company: { pt: 'Z.ro Global Payments', en: 'Z.ro Global Payments' },
    period: { pt: '2026', en: '2026' },
    summary: {
      pt: 'A empresa ia começar a processar pagamentos com cartão e precisava da certificação PCI DSS num prazo curto, mas dados de cartão e credenciais podiam chegar aos logs. Mascarei esses dados num ponto central e criei uma regra no CI que barra credencial com valor real nos arquivos de deploy.',
      en: 'The company was about to process card payments and needed the PCI DSS certification on a short deadline, but card data and credentials could reach the logs. I masked that data in one central place and added a CI rule that blocks credentials with a real value in deployment files.',
    },
    result: {
      text: {
        pt: 'A empresa obteve a certificação PCI DSS.',
        en: 'The company obtained the PCI DSS certification.',
      },
    },
    stack: [
      {
        name: 'Node.js · NestJS',
        role: {
          pt: 'o logger central e as integrações com os provedores',
          en: 'the central logger and the provider integrations',
        },
      },
      {
        name: 'Gitleaks',
        role: {
          pt: 'a regra de CI contra credencial com valor real',
          en: 'the CI rule against credentials with a real value',
        },
      },
      {
        name: 'Grafana',
        role: {
          pt: 'conferência dos logs nos testes',
          en: 'checking the logs during the tests',
        },
      },
    ],
    constraint: {
      pt: [
        'A empresa ia começar a processar pagamentos com cartão e precisava da certificação PCI DSS num prazo curto. Uma consultoria mapeou os requisitos de código, e o time de desenvolvimento fez uma força-tarefa para cumpri-los.',
        'Dados de cartão e credenciais podiam chegar aos logs: os erros das integrações com provedores, por exemplo, iam inteiros para o log, com o cabeçalho de autorização e o corpo da requisição. E credenciais podiam ser commitadas nos arquivos de deploy.',
      ],
      en: [
        'The company was about to process card payments and needed the PCI DSS certification on a short deadline. A consultancy mapped the code requirements, and the development team ran a task force to meet them.',
        'Card data and credentials could reach the logs: errors from the provider integrations, for example, were logged in full, with the authorization header and the request body. And credentials could be committed in deployment files.',
      ],
    },
    myPart: {
      pt: [
        'Fiquei com a parte de logs e segredos: escrevi os tickets desses requisitos e implementei os três.',
        'Mascarei os dados de cartão (número, CVV, validade e nome do portador) e as credenciais no logger central, com testes. Também passei a sanitizar os erros das integrações com provedores antes de irem para o log.',
        'No CI, criei uma regra que faz o pull request falhar quando uma variável com nome de credencial tem valor real nos arquivos de deploy. Ela exige um placeholder no lugar, entrou no checklist do pull request e ficou documentada: credencial real já commitada é caso de troca da credencial, não só do valor no arquivo.',
        'Antes, na tokenização de cartão, eu já tinha aplicado o mesmo princípio. O rascunho era de outro dev, que foi para outra demanda, e eu assumi e terminei. Seguindo o caminho dos dados do cartão, percebi que eles passavam abertos entre os serviços e iam inteiros para o log. Passei a criptografá-los entre os serviços e a logar só IDs e os 4 últimos dígitos; o número do cartão nunca é guardado.',
        'Outros devs do time fizeram verificações de CI contra vazamento pelo log e mascararam outros dados sensíveis em outros serviços.',
      ],
      en: [
        'I took the logs and secrets part: I wrote the tickets for these requirements and built all three.',
        'I masked card data (number, CVV, expiry date and cardholder name) and credentials in the central logger, with tests. I also made the errors from the provider integrations get sanitized before they are logged.',
        'In CI, I added a rule that fails a pull request when a credential-like variable has a real value in deployment files. It requires a placeholder instead, went into the pull request checklist and was documented: a real credential that was already committed calls for replacing the credential, not just the value in the file.',
        'Earlier, in card tokenization, I had already applied the same principle. The draft was written by another developer, who moved to other work, and I took it over and finished it. Following the path of the card data, I noticed it travelled in plain text between services and was logged in full. I made it travel encrypted between services, with logs holding only IDs and the last four digits; the card number is never stored.',
        'Other developers on the team added CI checks against leaks through the logs and masked other sensitive data in other services.',
      ],
    },
    decision: {
      options: {
        pt: [
          'Corrigir cada chamada de log, uma por uma.',
          'Contar com o code review para barrar dado sensível no log e credencial nos arquivos.',
          'Mascarar num ponto central e garantir a regra no CI.',
        ],
        en: [
          'Fix each log call, one by one.',
          'Rely on code review to stop sensitive data in the logs and credentials in the files.',
          'Mask in one central place and enforce the rule in CI.',
        ],
      },
      choice: {
        pt: 'Mascarar no logger central, sanitizar os erros das integrações antes do log e barrar credencial com valor real no CI.',
        en: 'Mask in the central logger, sanitize the integration errors before they are logged and block credentials with a real value in CI.',
      },
      why: {
        pt: [
          'Corrigir log por log seria lento num prazo curto.',
          'Depender só do code review falha por erro humano, não alcança o dev novo que ainda não conhece a regra e torna a manutenção mais difícil.',
          'Num ponto central, a proteção vale para todo log que passa por ali; no CI, a regra é verificada em todo pull request, sem depender de quem revisa.',
        ],
        en: [
          'Fixing each log call would be slow on a short deadline.',
          'Relying on code review alone fails through human error, does not reach a new developer who does not know the rule yet and makes maintenance harder.',
          'In one central place, the protection covers every log that goes through it; in CI, the rule is checked on every pull request, whoever reviews it.',
        ],
      },
    },
    outcome: {
      pt: [
        'A empresa obteve a certificação PCI DSS.',
        'Nenhum dado real de cartão apareceu nos logs de produção. A verificação foi feita com testes em ambiente local, em desenvolvimento e com o QA, conferindo os logs no Grafana.',
      ],
      en: [
        'The company obtained the PCI DSS certification.',
        'No real card data appeared in the production logs. We checked it with tests run locally, in development and with QA, looking at the logs in Grafana.',
      ],
    },
    diagram: {
      Svg: CardDataProtectionDiagram,
      description: cardDataProtectionDescription,
    },
  },
  {
    slug: 'articles-page-static',
    title: {
      pt: 'Página de artigos: páginas estáticas com revalidação para trazer tráfego orgânico',
      en: 'Articles page: static pages with revalidation to bring in organic traffic',
    },
    company: { pt: 'StartSe', en: 'StartSe' },
    period: { pt: '2022', en: '2022' },
    summary: {
      pt: 'A página de artigos devia trazer tráfego orgânico para a venda de cursos, mas era renderizada no navegador: um artigo levava 740 ms para carregar e a nota na Vercel era 40. Migrei a página para geração estática com Next.js, com revalidação, cache Redis, consultas mais enxutas e um ranking de artigos relacionados.',
      en: 'The articles page was meant to bring organic traffic to course sales, but it was rendered in the browser: an article took 740 ms to load and the Vercel score was 40. I moved the page to static generation with Next.js, with revalidation, a Redis cache, leaner queries and a ranking of related articles.',
    },
    result: {
      text: {
        pt: 'A nota na Vercel foi de 40 para 90, e os usuários identificados, de 0,5% para 4%.',
        en: 'The Vercel score went from 40 to 90, and identified users from 0.5% to 4%.',
      },
      highlight: {
        value: '445 ms',
        label: {
          pt: 'por artigo, antes 740 ms',
          en: 'per article, down from 740 ms',
        },
      },
    },
    stack: [
      {
        name: 'Next.js',
        role: {
          pt: 'as páginas, geradas estaticamente e revalidadas',
          en: 'the pages, statically generated and revalidated',
        },
      },
      {
        name: 'Strapi',
        role: {
          pt: 'os artigos e as tags; avisa por webhook quando um artigo muda',
          en: 'the articles and their tags; sends a webhook when an article changes',
        },
      },
      {
        name: 'Redis',
        role: {
          pt: 'cache na API, por artigo e por categoria',
          en: 'cache in the API, per article and per category',
        },
      },
      {
        name: 'PostgreSQL',
        role: {
          pt: 'consultas analisadas com EXPLAIN ANALYZE',
          en: 'queries analysed with EXPLAIN ANALYZE',
        },
      },
      {
        name: 'New Relic',
        role: {
          pt: 'medição do tempo de carregamento',
          en: 'measurement of the load time',
        },
      },
      {
        name: 'Vitest · Playwright',
        role: {
          pt: 'testes da página',
          en: 'tests of the page',
        },
      },
    ],
    constraint: {
      pt: [
        'A página de artigos devia ser uma porta de entrada para a venda de cursos, trazendo tráfego orgânico.',
        'Mas ela era renderizada no navegador: a página carregava e só depois buscava o artigo na API. Um artigo levava 740 ms para carregar, a nota na Vercel era 40, não havia artigos relacionados, e só 0,5% dos usuários ativos estavam identificados, com login.',
      ],
      en: [
        'The articles page was meant to be a way into course sales, bringing in organic traffic.',
        'But it was rendered in the browser: the page loaded and only then fetched the article from the API. An article took 740 ms to load, the Vercel score was 40, there were no related articles, and only 0.5% of the active users were identified, logged in.',
      ],
    },
    myPart: {
      pt: [
        'Primeiro, coloquei um cache Redis na API, na busca do artigo, com expiração por tempo.',
        'Depois, migrei a página para geração estática com Next.js (getStaticPaths e getStaticProps).',
        'Na migração, um artigo novo passou a ser gerado na primeira visita, sem deploy, e um webhook do Strapi passou a revalidar a página de um artigo editado.',
        'Na API, analisei as consultas ao PostgreSQL com EXPLAIN ANALYZE, deixei as consultas e o payload mais enxutos e paginei a lista de artigos de 5 em 5, com scroll infinito.',
        'Criei o ranking de artigos relacionados, que pondera relevância, recência e interesse, com fallback para os mais recentes. A lista é a mesma para todos os leitores de um artigo e usa as tags dos artigos no Strapi.',
        'Também passei a contar a leitura por tempo e porcentagem de scroll, gerei o sitemap e escrevi testes com Vitest e Playwright.',
      ],
      en: [
        'First, I added a Redis cache in the API, on the endpoint that fetches the article, with time-based expiry.',
        'Then I moved the page to static generation with Next.js (getStaticPaths and getStaticProps).',
        'With the migration, a new article is generated on its first visit, with no deploy, and a Strapi webhook revalidates the page of an edited article.',
        'In the API, I analysed the PostgreSQL queries with EXPLAIN ANALYZE, made the queries and the payload leaner and paginated the list of articles 5 at a time, with infinite scroll.',
        'I built the ranking of related articles, which weighs relevance, recency and interest, falling back to the most recent ones. The list is the same for every reader of an article and uses the article tags in Strapi.',
        'I also counted a read by time and scroll depth, generated the sitemap and wrote tests with Vitest and Playwright.',
      ],
    },
    decision: {
      options: {
        pt: [
          'Manter a renderização no navegador e só otimizar a API e o payload.',
          'Gerar as páginas dos artigos com antecedência (geração estática) e revalidar quando um artigo muda.',
        ],
        en: [
          'Keep rendering in the browser and only optimise the API and the payload.',
          'Generate the article pages in advance (static generation) and revalidate them when an article changes.',
        ],
      },
      choice: {
        pt: 'Geração estática com Next.js: fallback: true para artigos novos, revalidação sob demanda pelo webhook do Strapi e revalidação por tempo como rede de segurança.',
        en: 'Static generation with Next.js: fallback: true for new articles, on-demand revalidation through the Strapi webhook and time-based revalidation as a safety net.',
      },
      why: {
        pt: [
          'Renderizada no navegador, a página só tem o artigo depois que o JavaScript roda e a API responde. Para uma página que depende de tráfego orgânico, o artigo precisava chegar pronto no HTML.',
          'O cache Redis na API veio antes, mas, com ele, o navegador ainda precisava chamar a API para mostrar o artigo. A página estática tirou essa chamada do caminho do leitor.',
          'Gerar com antecedência não obrigava a publicar por deploy. Com fallback: true, um artigo novo é gerado na primeira visita. Quando um artigo é editado no Strapi, o webhook revalida só a página dele.',
          'Os artigos relacionados são os mesmos para todos os leitores de um artigo, então cabem na página gerada, sem renderizar a cada requisição.',
        ],
        en: [
          'Rendered in the browser, the page only has the article after the JavaScript runs and the API responds. For a page that depends on organic traffic, the article had to arrive ready in the HTML.',
          "The Redis cache in the API came first, but with it the browser still had to call the API to show the article. The static page took that call out of the reader's way.",
          'Generating in advance did not mean publishing through a deploy. With fallback: true, a new article is generated on its first visit. When an article is edited in Strapi, the webhook revalidates only its page.',
          'Related articles are the same for every reader of an article, so they fit in the generated page, with no rendering on each request.',
        ],
      },
    },
    outcome: {
      pt: [
        'Medido no New Relic, o carregamento de um artigo passou de 740 ms para 445 ms (−40%). A nota na Vercel foi de 40 para 90.',
        'Os usuários identificados passaram de 0,5% para 4% dos ativos, e a página chegou a 1 milhão de engajamentos por mês, com a leitura contada por tempo e scroll. Os leads orgânicos também aumentaram.',
      ],
      en: [
        'Measured in New Relic, loading an article went from 740 ms to 445 ms (−40%). The Vercel score went from 40 to 90.',
        'Identified users went from 0.5% to 4% of the active users, and the page reached 1 million engagements a month, with a read counted by time and scroll. Organic leads also grew.',
      ],
    },
    limits: {
      pt: [
        'O webhook revalidava só a página do artigo. As páginas de listagem e de categoria só pegavam mudanças pela revalidação por tempo, então um artigo novo ou editado podia demorar a aparecer nelas.',
        'O cache Redis expirava só por tempo. Uma página revalidada logo depois de uma edição ainda podia receber da API a versão anterior do artigo, até o cache expirar.',
      ],
      en: [
        'The webhook revalidated only the article page. The listing and category pages picked up changes only through the time-based revalidation, so a new or edited article could take a while to show up there.',
        'The Redis cache expired only by time. A page revalidated right after an edit could still get the previous version of the article from the API, until the cache expired.',
      ],
    },
  },
]
