import { notFound } from 'next/navigation'

import { getDictionary, hasLocale } from './dictionaries'

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const dict = await getDictionary(lang)

  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center px-6">
      <h1 className="text-4xl font-semibold tracking-tight">
        {dict.home.title}
      </h1>
    </main>
  )
}
