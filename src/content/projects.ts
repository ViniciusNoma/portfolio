import type { Dictionary, Locale } from '@/app/[lang]/dictionaries'

export type Localized = Record<Locale, string>

/** A page of the repository worth opening first; the label is in the dictionaries. */
export type ProjectLink = {
  kind: keyof Dictionary['projects']['links']
  url: string
}

/** What a pinned repository's card shows on top of its GitHub data. */
export type ProjectExtra = {
  /** Replaces the GitHub description. */
  description: Localized
  problemSolution?: { problem: Localized; solution: Localized }
  /** One measured number, such as `{ value: '400 ms', label: … }`. */
  highlight?: { value: string; label: Localized }
  /** Where a reviewer can inspect the project, in display order. */
  links?: readonly ProjectLink[]
  /**
   * GitHub topics to show first, in this order. A topic the repository does not have is
   * skipped, so the card never shows one that is not on GitHub.
   */
  topics?: readonly string[]
}

/**
 * Extra content for pinned repositories, keyed by repository name (issue #8). Every text
 * and number comes from the owner's notes; a pinned repository without an entry shows its
 * GitHub description in both languages.
 */
export const projectExtras: Readonly<Record<string, ProjectExtra>> = {
  'go-s3-upload-api': {
    description: {
      pt: 'API REST em Go para enviar, baixar e gerenciar arquivos em storage compatível com S3, com metadados em Postgres. Construída com Clean Architecture e TDD.',
      en: 'A Go REST API to upload, download and manage files on S3-compatible storage, with metadata in Postgres. Built with Clean Architecture and TDD.',
    },
    problemSolution: {
      problem: {
        pt: 'Arquivos grandes não devem passar pela API, e um envio interrompido não pode deixar um arquivo incompleto disponível para o cliente.',
        en: 'Large files should not go through the API, and an interrupted upload must not leave an incomplete file available to clients.',
      },
      solution: {
        pt: 'O cliente envia as partes direto para o storage, com URLs pré-assinadas. Antes de liberar o arquivo, a API confere se todas as partes chegaram e valida o tamanho e o tipo do conteúdo. Se a API cair no meio do processo, uma rotina em segundo plano corrige o que ficou pendente.',
        en: 'The client sends the parts straight to the storage through presigned URLs. Before releasing the file, the API checks that every part arrived and validates the size and content type. If the API crashes midway, a background job repairs what was left pending.',
      },
    },
    links: [
      // The README opens with the commands to run it, under its title.
      {
        kind: 'run',
        url: 'https://github.com/ViniciusNoma/go-s3-upload-api#go-s3-upload-api',
      },
      {
        kind: 'openapi',
        url: 'https://github.com/ViniciusNoma/go-s3-upload-api/blob/main/api/openapi.yaml',
      },
      // One suite for the in-memory fake and the real S3.
      {
        kind: 'storageTests',
        url: 'https://github.com/ViniciusNoma/go-s3-upload-api/blob/main/internal/storagetest/contract.go',
      },
    ],
    // What the description does not say already.
    topics: [
      'idempotency',
      'concurrency',
      'presigned-urls',
      'multipart-upload',
      'contract-testing',
    ],
  },
  portfolio: {
    description: {
      pt: 'O código deste site: Next.js e TypeScript, em português e inglês, com páginas estáticas e formulário de contato protegido contra spam.',
      en: 'The code of this site: Next.js and TypeScript, in Portuguese and English, with static pages and a contact form protected against spam.',
    },
    problemSolution: {
      problem: {
        pt: 'Um site pessoal precisa abrir rápido e ser acessível, e continuar assim a cada mudança.',
        en: 'A personal site has to load fast and be accessible, and stay that way with every change.',
      },
      solution: {
        pt: 'As páginas são estáticas, e o JavaScript só é usado onde há interação. Em cada pull request, o CI testa a versão publicada para revisão: cada página precisa de pelo menos 95 pontos nas quatro notas do Lighthouse e passa por testes de acessibilidade nos dois temas.',
        en: 'The pages are static, and JavaScript is only used where there is interaction. On every pull request, CI tests the preview deployment: each page needs at least 95 in all four Lighthouse scores and goes through accessibility tests in both themes.',
      },
    },
    links: [
      {
        kind: 'decisions',
        url: 'https://github.com/ViniciusNoma/portfolio#engineering-decisions',
      },
      {
        kind: 'run',
        url: 'https://github.com/ViniciusNoma/portfolio#run-it-locally',
      },
    ],
  },
}
