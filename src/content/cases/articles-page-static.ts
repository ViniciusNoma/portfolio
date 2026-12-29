import type { CaseStudy } from './types'

export const articlesPageStatic: CaseStudy = {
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
}
