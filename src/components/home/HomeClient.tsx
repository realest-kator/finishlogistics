'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Plane, Ship, Truck } from 'lucide-react'
import { TRANSLATIONS, type Locale } from '@/lib/i18n'
import { validateTrackingNumber } from '@/lib/utils'
import PublicFooter from '@/components/layout/PublicFooter'
import PublicHeader from '@/components/layout/PublicHeader'
import LocationSelector from '@/components/layout/LocationSelector'
import CountryRateSelector from '@/components/shipping/CountryRateSelector'

interface HomeClientProps {
  initialCountry: { code: string; name: string }
  defaultLocale: Locale
}

export default function HomeClient({ initialCountry, defaultLocale }: HomeClientProps) {
  const router = useRouter()
  const [locale, setLocale] = useState<Locale>(defaultLocale)
  const [trackingInput, setTrackingInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const t = TRANSLATIONS[locale]

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const value = trackingInput.trim().toUpperCase()

    if (!value) {
      setError(t.enterTrackingNumber)
      return
    }

    if (!validateTrackingNumber(value)) {
      setError(t.invalidFormat)
      return
    }

    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 600))
    router.push(`/tracking/${value}`)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* ─── STICKY GLOBAL HEADER ─── */}
      <PublicHeader detectedCountry={initialCountry} locale={locale} onLocaleChange={setLocale} />

      <main className="flex-grow">
        {/* ─── SPLIT-LAYOUT HERO (shrinks on scroll) ─── */}
        <section
          className={`relative flex overflow-hidden bg-slate-950 transition-[min-height] duration-500 ease-out ${
            scrolled ? 'min-h-[280px] md:min-h-[320px]' : 'min-h-[520px] md:min-h-[640px]'
          }`}
          aria-labelledby="hero-heading"
        >
          {/* LEFT COLUMN — 55% */}
          <div className="relative z-10 flex flex-col justify-center w-full md:w-[55%] px-6 sm:px-10 md:px-16 py-16 md:py-20">
            <h1
              id="hero-heading"
              className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-4"
            >
              {t.heroTitle}
            </h1>
            <p className="text-slate-400 text-base md:text-lg mb-8 max-w-md">
              {t.heroSubtitle}
            </p>

            {/* Tracking form */}
            <form onSubmit={handleTrack} noValidate className="flex flex-col sm:flex-row gap-3 max-w-md">
              <label htmlFor="tracking-number-field" className="sr-only">
                {t.trackLabel}
              </label>
              <input
                id="tracking-number-field"
                type="text"
                value={trackingInput}
                onChange={(e) => {
                  setTrackingInput(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))
                  setError('')
                }}
                placeholder={t.trackPlaceholder}
                className="flex-1 px-4 py-3 rounded bg-slate-800 border border-slate-700 text-white font-mono text-sm uppercase placeholder:text-slate-500 focus:outline-none focus:border-[var(--fl-orange)]"
                disabled={loading}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold rounded transition-colors disabled:opacity-50"
              >
                {loading ? (
                  <svg className="animate-spin w-5 h-5 mx-auto" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  t.trackBtn
                )}
              </button>
            </form>
            {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

            {/* Route strip */}
            <p className="mt-8 text-xs text-slate-600 tracking-widest uppercase">
              Lagos · London · New York · Dubai · Toronto
            </p>
          </div>

          {/* RIGHT COLUMN — 45%, image only, hidden on mobile */}
          <div className="hidden md:block absolute right-0 top-0 h-full w-[45%]">
            <div
              className="absolute inset-0"
              style={{
                maskImage: 'linear-gradient(to right, transparent 0%, black 12%)',
                WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%)',
              }}
            >
              <Image
                src="/hero1.jpg"
                alt="International air freight cargo"
                fill
                priority
                sizes="45vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </section>

        {/* ─── QUICK ACTIONS ─── */}
        <section className="bg-white border-b border-[var(--fl-border)] py-14 md:py-20" aria-labelledby="services-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="services-heading" className="text-xl sm:text-2xl font-semibold text-finish-charcoal mb-8">
              Finish Logistics shipping solutions
            </h2>
            <div className="divide-y divide-[var(--fl-border)]">
              {[
                { title: t.shipNow, desc: t.shipNowDesc, href: '/shipments/new' },
                { title: t.getQuote, desc: t.getQuoteDesc, href: '/#calculator' },
                { title: t.finishBusiness, desc: t.finishBusinessDesc, href: '/services/freight' },
              ].map((act) => (
                <Link
                  key={act.href}
                  href={act.href}
                  className="flex items-center justify-between py-5 group hover:text-[var(--fl-orange)] transition-colors"
                >
                  <div>
                    <span className="font-semibold text-finish-charcoal group-hover:text-[var(--fl-orange)] transition-colors">
                      {act.title}
                    </span>
                    <p className="text-finish-gray text-sm mt-0.5">{act.desc}</p>
                  </div>
                  <span className="text-finish-gray group-hover:text-[var(--fl-orange)] transition-colors ml-4 flex-shrink-0">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ─── RATE CALCULATOR ─── */}
        <section className="bg-white border-b border-[var(--fl-border)] py-14 md:py-20" id="calculator">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CountryRateSelector />
          </div>
        </section>

        {/* ─── WHY FINISH LOGISTICS ─── */}
        <section className="bg-white py-14 md:py-20" aria-labelledby="why-finish-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="why-finish-heading" className="text-2xl sm:text-3xl font-semibold text-finish-charcoal mb-4">
              {t.whyFinish}
            </h2>
            <p className="text-finish-gray text-sm sm:text-base max-w-2xl mb-10">
              We handle international air freight shipments from Nigeria to 20+ countries across Europe and North America.
            </p>

            {/* Service pillars */}
            <div className="grid sm:grid-cols-3 gap-8">
              {[
                { title: t.airFreight, desc: t.airFreightDesc, icon: Plane },
                { title: t.oceanFreight, desc: t.oceanFreightDesc, icon: Ship },
                { title: t.roadLogistics, desc: t.roadLogisticsDesc, icon: Truck },
              ].map((pillar, i) => (
                <div key={i} className="border-l-2 border-[var(--fl-orange)] pl-4">
                  <pillar.icon className="w-5 h-5 text-[var(--fl-orange)] mb-2" />
                  <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{pillar.title}</h3>
                  <p className="text-finish-gray text-xs leading-relaxed">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
