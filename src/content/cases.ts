import type { ComponentType } from 'react'

import type { Locale } from '@/app/[lang]/dictionaries'

import {
  LatamPaymentRailsDiagram,
  latamPaymentRailsDescription,
} from './diagrams/latam-payment-rails'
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
 * Case studies, in the order of the home page (issue #33; texts in #40, #35 and #39). Every
 * fact and number comes from the owner's notes. While the list is empty, the Cases section
 * and its header link are hidden and there is no case page.
 */
export const cases: readonly CaseStudy[] = [
  {
    slug: 'latam-payment-rails',
    title: {
      pt: 'Rails de pagamento LATAM: transferência bancária com fallback entre PSPs',
      en: 'LATAM payment rails: bank transfers with fallback between PSPs',
    },
    company: { pt: 'Z.ro Global Payments', en: 'Z.ro Global Payments' },
    period: { pt: 'ago. – set. 2025', en: 'Aug – Sep 2025' },
    summary: {
      pt: 'Comecei e construí a base do serviço de transferência bancária (pay-in e payout) para Peru, Chile e Argentina, com uma interface única de gateway e roteamento por prioridade entre PSPs. Antes, convenci o PM a lançar primeiro no Peru e no Chile, onde havia mais margem de erro.',
      en: 'I started the bank transfer service (pay-in and payout) for Peru, Chile and Argentina and built its base, with one gateway interface and priority routing between PSPs. Before that, I convinced the PM to launch in Peru and Chile first, where there was more room for error.',
    },
    result: {
      text: {
        pt: 'No ar no Peru e no Chile com cerca de 10 merchants; os alertas caíram de cerca de 8 por semana para 1 ou 2 por mês em duas semanas.',
        en: 'Live in Peru and Chile with about 10 merchants; alerts fell from about 8 a week to 1–2 a month within two weeks.',
      },
      highlight: {
        value: '~10',
        label: { pt: 'merchants no lançamento', en: 'merchants at launch' },
      },
    },
    stack: [
      {
        name: 'Node.js · NestJS',
        role: {
          pt: 'o serviço, em Clean Architecture (domain / application / infrastructure / interface)',
          en: 'the service, in Clean Architecture (domain / application / infrastructure / interface)',
        },
      },
      {
        name: 'PostgreSQL · pg_partman',
        role: {
          pt: 'tabelas de depósito e payout com partições diárias e retenção de 3 meses',
          en: 'deposit and payout tables with daily partitions and 3-month retention',
        },
      },
      {
        name: 'Redis',
        role: {
          pt: 'cache da transação pelo id e pelo id externo do PSP, que chega no webhook',
          en: "cache of each transaction by its id and by the PSP's external id, which comes in the webhook",
        },
      },
      {
        name: 'NATS',
        role: {
          pt: 'eventos e observers do fluxo: criar → pendente → erro',
          en: 'events and observers of the flow: create → pending → error',
        },
      },
      {
        name: 'Monnet · Paysafe',
        role: {
          pt: 'PSPs atrás da mesma interface de gateway',
          en: 'PSPs behind the same gateway interface',
        },
      },
      {
        name: 'Grafana · Slack',
        role: {
          pt: 'alertas depois do lançamento',
          en: 'alerts after the launch',
        },
      },
    ],
    constraint: {
      pt: [
        'A Z.ro Global Payments é uma PayFac multi-país: 6 países da América Latina e mais de 20 métodos de pagamento locais, com uma integração única para o merchant. Em agosto e setembro de 2025, ela precisava de um serviço novo de transferência bancária, com pay-in e payout, para Peru, Chile e Argentina.',
        'Dois PSPs, Monnet e Paysafe, atendiam esses países. O PM queria lançar primeiro nos países com os clientes de maior peso.',
      ],
      en: [
        'Z.ro Global Payments is a multi-country PayFac: 6 Latin American countries and more than 20 local payment methods, with a single integration for the merchant. In August and September 2025 it needed a new bank transfer service, for pay-in and payout, in Peru, Chile and Argentina.',
        'Two PSPs, Monnet and Paysafe, served those countries. The PM wanted to launch first in the countries with the largest clients.',
      ],
    },
    myPart: {
      pt: [
        'O serviço começou comigo: o scaffold em Clean Architecture (domain / application / infrastructure / interface), as entidades e tabelas de depósito e payout, o gateway da Monnet, o roteamento por prioridade, os webhooks de pay-in da Monnet e da Paysafe com os use cases de autorizado, recusado, expirado e liquidado, e o CUIT da Argentina.',
        'No banco, as tabelas de depósito e payout têm partições diárias com pg_partman e retenção de 3 meses. A transação fica em cache no Redis pelo id e pelo id externo do PSP. A criação é idempotente pelo id de transação do merchant: repetir devolve a transação que já existe. O fluxo roda com eventos NATS.',
        'No lançamento, testei o fluxo de pagamentos com o QA, adicionei logs em pontos estratégicos e tirei dúvidas de payload, retorno e negócio direto com os PSPs.',
        'Outros devs fizeram partes do serviço: a renomeação de tabelas, os tipos de documento da Monnet, o tratamento de erro do payout, a tabela de bancos, o recebimento dos webhooks de payout da Monnet, o cron de liquidação D+N e o redirectUrl.',
      ],
      en: [
        'The service started with me: the scaffold in Clean Architecture (domain / application / infrastructure / interface), the deposit and payout entities and tables, the Monnet gateway, the priority routing, the pay-in webhooks from Monnet and Paysafe with the authorized, declined, expired and settled use cases, and CUIT for Argentina.',
        "In the database, the deposit and payout tables have daily partitions with pg_partman and 3-month retention. Each transaction is cached in Redis by its id and by the PSP's external id. Creation is idempotent on the merchant's transaction id: a repeat returns the transaction that already exists. The flow runs on NATS events.",
        'For the launch, I tested the payment flow with QA, added logs at strategic points and settled payload, response and business questions directly with the PSPs.',
        "Other developers built parts of the service: the table renaming, Monnet's document types, payout error handling, the bank table, receiving Monnet's payout webhooks, the D+N settlement cron and the redirectUrl.",
      ],
    },
    decision: {
      options: {
        pt: [
          'Lançar primeiro nos países com os clientes de maior peso (a proposta do PM).',
          'Lançar primeiro no Peru e no Chile, com fallback entre Monnet e Paysafe (a minha proposta).',
        ],
        en: [
          "Launch first in the countries with the largest clients (the PM's proposal).",
          'Launch first in Peru and Chile, with fallback between Monnet and Paysafe (my proposal).',
        ],
      },
      choice: {
        pt: 'Peru e Chile primeiro, atrás de uma interface única de gateway com roteamento por prioridade e fallback no pay-in.',
        en: 'Peru and Chile first, behind one gateway interface with priority routing and fallback on pay-in.',
      },
      why: {
        pt: [
          'Empresas menores e menos transações davam mais margem de erro, com impacto ainda positivo. E Monnet e Paysafe atendiam os dois países, o que permitia fallback entre elas. Com esses argumentos, convenci o PM.',
          'A interface única de gateway serve para todos os PSPs: adicionar ou trocar um provedor não mexe no domínio. O roteamento segue uma lista de prioridade configurável. Uma recusa de negócio do PSP (PspException) para na hora; qualquer outro erro (rede, 5xx, timeout) passa para o próximo provedor.',
          'A Argentina foi ligada só depois que Peru e Chile ficaram estáveis, uma decisão do time com o PM: ela usava os mesmos provedores e o mesmo fluxo, e mudavam só as validações do país (CBU, CUIT).',
        ],
        en: [
          'Smaller companies and fewer transactions gave more room for error while still having impact. And both Monnet and Paysafe served those two countries, which allowed fallback between them. With these arguments I convinced the PM.',
          'One gateway interface serves every PSP: adding or swapping a provider does not touch the domain. Routing follows a configurable priority list. A business refusal from the PSP (PspException) stops at once; any other error (network, 5xx, timeout) moves to the next provider.',
          "Argentina was switched on only after Peru and Chile were stable, a decision of the team with the PM: it used the same providers and the same flow, and only the country's validations (CBU, CUIT) changed.",
        ],
      },
    },
    outcome: {
      pt: [
        'Peru e Chile entraram em produção em agosto de 2025, com cerca de 10 merchants. Os alertas do Grafana no Slack começaram em cerca de 8 por semana e, em duas semanas, caíram para 1 ou 2 por mês.',
        'Mais da metade eram falsos positivos, e ajustei a lógica de verificação. Os erros reais de webhook de status eu corrigia em até 1 dia, reforçando a validação dos dados de entrada e de saída; os erros de configuração de onboarding eram do time de compliance. Os problemas foram encontrados e ajustados antes que algum cliente abrisse ticket.',
        'Depois vieram a Argentina, em setembro de 2025, e o México (NextPay), no começo de 2026.',
      ],
      en: [
        'Peru and Chile went live in August 2025 with about 10 merchants. Grafana alerts to Slack started at about 8 a week and, within two weeks, fell to 1–2 a month.',
        'More than half were false positives, and I adjusted the check logic. Real status-webhook errors I fixed within a day, tightening the validation of input and output data; onboarding configuration errors belonged to the compliance team. Issues were found and fixed before any client opened a ticket.',
        'Argentina followed in September 2025, and Mexico (NextPay) in early 2026.',
      ],
    },
    limits: {
      pt: [
        'O payout tinha só a Monnet, sem fallback.',
        'Depois de um erro no payout, não havia consulta de status ao PSP. Mais tarde, outro dev criou o tratamento de "resultado desconhecido" para outro provedor.',
      ],
      en: [
        'Payout had only Monnet, with no fallback.',
        'After a payout error there was no status query to the PSP. Later, another developer added "unknown result" handling for a different provider.',
      ],
    },
    diagram: {
      Svg: LatamPaymentRailsDiagram,
      description: latamPaymentRailsDescription,
    },
  },
]
