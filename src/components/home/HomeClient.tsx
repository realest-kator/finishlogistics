'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Search, Plane, Ship, Truck,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import Reveal from '@/components/ui/Reveal'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'
import { TRANSLATIONS, type Locale } from '@/lib/i18n'
import { validateTrackingNumber } from '@/lib/utils'
import PublicFooter from '@/components/layout/PublicFooter'
import PublicHeader from '@/components/layout/PublicHeader'
import LocationSelector from '@/components/layout/LocationSelector'
import CountryRateSelector from '@/components/shipping/CountryRateSelector'

// Array of non-logo hero marketing images from public folder
const HERO_IMAGES = [
  { src: '/hero.png', alt: 'Global Express Logistics Freight Truck' },
  { src: '/hero1.jpg', alt: 'Air Freight Cargo Plane Runway at Sunset' },
  { src: '/hero2.jpg', alt: 'Modern Logistics Warehouse Sorting Facility' },
  { src: '/hero3.jpg', alt: 'Express Cargo Transport Truck on Highway' },
]

const SLIDE_INTERVAL_MS = 5000 // 5 seconds — slower, less frantic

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

  // Hero Slider state
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const t = TRANSLATIONS[locale]

  // Auto-rotating slider interval
  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length)
    }, SLIDE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [isPaused])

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

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length)

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* ─── STICKY GLOBAL HEADER ─── */}
      <PublicHeader detectedCountry={initialCountry} locale={locale} onLocaleChange={setLocale} />

      <main className="flex-grow">
        {/* ─── ANIMATED HERO SLIDER SECTION WITH TRACKING MODULE ─── */}
        <section
          className="relative py-12 md:py-20 overflow-hidden border-b border-finish-gray-light bg-slate-950 min-h-[480px] md:min-h-[560px] flex items-center"
          aria-labelledby="hero-heading"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Animated Background Slider Images */}
          <div className="absolute inset-0 z-0">
            {HERO_IMAGES.map((img, idx) => {
              const isActive = idx === currentSlide
              return (
                <div
                  key={img.src}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'
                  }`}
                >
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    priority={idx === 0}
                    sizes="100vw"
                    className={`object-cover object-center transition-transform duration-[2000ms] ease-out ${
                      isActive ? 'scale-105' : 'scale-100'
                    }`}
                  />
                </div>
              )
            })}
            {/* Dark overlay for legibility */}
            <div
              className="absolute inset-0 bg-slate-950/60 z-20"
              aria-hidden="true"
            />
          </div>

          {/* Navigation Arrow Buttons */}
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded bg-black/40 hover:bg-[var(--fl-orange)] text-white border border-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)]"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded bg-black/40 hover:bg-[var(--fl-orange)] text-white border border-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--fl-orange)]"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Main Overlay Content */}
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-30 w-full">
            <h1
              id="hero-heading"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight tracking-tight mb-4"
            >
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto mb-8">
              {t.heroSubtitle}
            </p>

            {/* Tracking Search Card */}
            <div className="bg-white rounded max-w-lg mx-auto overflow-hidden text-left border border-slate-200/80 shadow-lg">
              <div className="bg-slate-900 px-6 py-4 border-b border-slate-800">
                <h2 className="text-white font-semibold text-sm sm:text-base flex items-center gap-2">
                  <Search className="w-4 h-4 text-[var(--fl-orange)]" />
                  {t.trackLabel}
                </h2>
              </div>
              <div className="p-5">
                <form onSubmit={handleTrack} noValidate>
                  <div className="relative mb-4">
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
                      className="w-full px-4 py-3.5 border border-slate-300 rounded bg-slate-50 font-mono text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[var(--fl-orange)] focus:bg-white focus:ring-2 focus:ring-[var(--fl-orange)]/20 transition-all"
                      disabled={loading}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      <Search className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="mb-4 text-xs text-red-600 font-medium flex items-center gap-1.5 bg-red-50 p-2.5 rounded border border-red-200">
                      <svg className="w-4 h-4 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 px-6 rounded bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-base transition-colors duration-200 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        <span>{t.loading}</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>{t.trackBtn}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Slider Indicator Dots */}
            <div className="flex items-center justify-center gap-2 mt-6" aria-label="Hero slider pagination">
              {HERO_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === currentSlide
                      ? 'w-6 bg-[var(--fl-orange)]'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ─── QUICK ACTIONS ─── */}
        <section className="bg-white border-b border-[var(--fl-border)] py-14 md:py-20" aria-labelledby="services-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <h2 id="services-heading" className="text-xl sm:text-2xl font-semibold text-finish-charcoal mb-8">
                Finish Logistics shipping solutions
              </h2>
            </Reveal>
            <StaggerReveal className="divide-y divide-[var(--fl-border)]">
              {[
                { title: t.shipNow, desc: t.shipNowDesc, href: '/shipments/new' },
                { title: t.getQuote, desc: t.getQuoteDesc, href: '/#calculator' },
                { title: t.finishBusiness, desc: t.finishBusinessDesc, href: '/services/freight' },
              ].map((act) => (
                <StaggerItem key={act.href}>
                  <Link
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
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </section>

        {/* ─── RATE CALCULATOR ─── */}
        <section className="bg-white border-b border-[var(--fl-border)] py-14 md:py-20" id="calculator">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal delay={0.1}>
              <CountryRateSelector />
            </Reveal>
          </div>
        </section>

        {/* ─── WHY FINISH LOGISTICS ─── */}
        <section className="bg-white py-14 md:py-20" aria-labelledby="why-finish-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <h2 id="why-finish-heading" className="text-2xl sm:text-3xl font-semibold text-finish-charcoal mb-4">
                {t.whyFinish}
              </h2>
              <p className="text-finish-gray text-sm sm:text-base max-w-2xl mb-10">
                We handle international air freight shipments from Nigeria to 20+ countries across Europe and North America.
              </p>
            </Reveal>

            {/* Service pillars */}
            <StaggerReveal className="grid sm:grid-cols-3 gap-8">
              {[
                { title: t.airFreight, desc: t.airFreightDesc, icon: Plane },
                { title: t.oceanFreight, desc: t.oceanFreightDesc, icon: Ship },
                { title: t.roadLogistics, desc: t.roadLogisticsDesc, icon: Truck },
              ].map((pillar, i) => (
                <StaggerItem key={i}>
                  <div className="border-l-2 border-[var(--fl-orange)] pl-4">
                    <pillar.icon className="w-5 h-5 text-[var(--fl-orange)] mb-2" />
                    <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{pillar.title}</h3>
                    <p className="text-finish-gray text-xs leading-relaxed">{pillar.desc}</p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerReveal>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
