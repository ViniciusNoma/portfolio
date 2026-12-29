import {
  CardDataProtectionDiagram,
  cardDataProtectionDescription,
} from '../diagrams/card-data-protection'

import type { CaseStudy } from './types'

export const cardDataProtection: CaseStudy = {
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
}
