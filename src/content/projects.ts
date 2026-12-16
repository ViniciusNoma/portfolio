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
        pt: 'O cliente envia as partes direto para o storage, com URLs pré-assinadas. Antes de liberar o arquivo, a API confere se todas as partes chegaram e valida o tamanho e o tipo do conteúdo. Se o cliente repetir a conclusão, recebe o mesmo arquivo.',
        en: 'The client sends the parts straight to the storage through presigned URLs. Before releasing the file, the API checks that every part arrived and validates the size and content type. If the client retries the completion, it gets the same file.',
      },
    },
    // README, "Testing strategy"; reproduced with `go test ./internal/domain -cover`.
    highlight: {
      value: '100%',
      label: {
        pt: 'de cobertura de testes na camada de domínio',
        en: 'test coverage in the domain layer',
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
      {
        kind: 'contractTests',
        url: 'https://github.com/ViniciusNoma/go-s3-upload-api/blob/main/internal/adapter/httpapi/contract_test.go',
      },
    ],
  },
}
