import { getDictionary, hasLocale } from './dictionaries'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Work from '@/components/Work'
import About from '@/components/About'
import Skills from '@/components/Skills'
import Contact from '@/components/Contact'
import Footer from '@/components/Footer'

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)

  return (
    <>
      <Nav dict={dict.nav} locale={lang} />
      <main>
        <Hero dict={dict.hero} />
        <Work dict={dict.work} locale={lang} />
        <About dict={dict.about} />
        <Skills dict={dict.skills} />
        <Contact dict={dict.contact} />
      </main>
      <Footer dict={dict.footer} locale={lang} />
    </>
  )
}
