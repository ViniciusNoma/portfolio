import {
  WebhookIdempotencyDiagram,
  webhookIdempotencyDescription,
} from '../diagrams/webhook-idempotency'

import type { CaseStudy } from './types'

export const webhookIdempotency: CaseStudy = {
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
}
