'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  Search, Globe, Star,
  Plane, Ship, Truck,
  ChevronLeft, ChevronRight
} from 'lucide-react'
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

const SLIDE_INTERVAL_MS = 2000 // 2 seconds rotation interval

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

  // Auto-rotating slider interval (2000ms delay)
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
    // Small artificial delay for fluid UI transition
    await new Promise((resolve) => setTimeout(resolve, 600))
    router.push(`/tracking/${value}`)
    setLoading(false)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length)
  }

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col font-sans">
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
                    className={`object-cover object-center transition-transform duration-2000 ease-out ${
                      isActive ? 'scale-105' : 'scale-100'
                    }`}
                  />
                </div>
              )
            })}

            {/* Dark Gradient Overlay for optimal legibility */}
            <div
              className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/65 to-slate-900/40 z-20"
              aria-hidden="true"
            />
          </div>

          {/* Navigation Arrow Buttons */}
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/40 hover:bg-finish-red text-white backdrop-blur-sm border border-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-finish-yellow"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/40 hover:bg-finish-red text-white backdrop-blur-sm border border-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-finish-yellow"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Main Overlay Content */}
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-30 w-full">
            <h1 id="hero-heading" className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight tracking-tight mb-4 drop-shadow-md">
              {t.heroTitle}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-gray-200 max-w-2xl mx-auto mb-8 font-medium drop-shadow-sm">
              {t.heroSubtitle}
            </p>

            {/* Tracking Search Card */}
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 max-w-lg mx-auto overflow-hidden text-left">
              <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-800">
                <h2 className="text-white font-bold text-sm sm:text-base flex items-center gap-2">
                  <Search className="w-5 h-5 text-finish-orange" />
                  {t.trackLabel}
                </h2>
              </div>
              <div className="p-6">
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
                      className="w-full px-4 py-3.5 border border-slate-300 rounded-xl bg-slate-50 font-mono text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-finish-orange focus:bg-white focus:ring-2 focus:ring-finish-orange/20 transition-all"
                      disabled={loading}
                      autoComplete="off"
                      spellCheck={false}
                    />
                    <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                      <Search className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="mb-4 text-xs text-red-600 font-bold flex items-center gap-1.5 bg-red-50 p-2.5 rounded-lg border border-red-200">
                      <svg className="w-4 h-4 flex-shrink-0 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-finish-orange hover:bg-orange-600 text-white font-bold text-base shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50"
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
                        <Search className="w-5 h-5" />
                        <span>{t.trackBtn}</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Slider Indicator Dots */}
            <div className="flex items-center justify-center gap-2.5 mt-8" aria-label="Hero slider pagination">
              {HERO_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    idx === currentSlide
                      ? 'w-8 bg-finish-yellow shadow-md'
                      : 'w-2.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ─── QUICK ACTIONS GRID ─── */}
        <section className="bg-white py-12 md:py-16 border-b border-finish-gray-light" aria-labelledby="services-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 id="services-heading" className="text-xl sm:text-2xl font-black text-finish-charcoal text-center mb-8 uppercase tracking-wide">
              Finish Logistics Shipping Solutions
            </h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {[
                { title: t.shipNow, sub: t.shipNowSub, desc: t.shipNowDesc, icon: Truck, border: 'hover:border-finish-red' },
                { title: t.getQuote, sub: t.getQuoteSub, desc: t.getQuoteDesc, icon: Plane, border: 'hover:border-finish-charcoal' },
                { title: t.finishBusiness, sub: t.finishBusinessSub, desc: t.finishBusinessDesc, icon: Star, border: 'hover:border-finish-yellow' }
              ].map((act, index) => (
                <div key={index} className={`finish-card p-6 border-2 border-transparent transition-all duration-200 ${act.border}`}>
                  <div className="w-12 h-12 bg-finish-red rounded-finish flex items-center justify-center mb-4">
                    <act.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-finish-charcoal text-base">{act.title}</h3>
                  <p className="text-finish-red text-xs font-bold mb-2">{act.sub}</p>
                  <p className="text-finish-gray text-xs sm:text-sm leading-relaxed">{act.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── DYNAMIC COUNTRY SHIPPING RATE CALCULATOR ─── */}
        <section className="bg-finish-gray-pale py-12 border-b border-finish-gray-light" id="calculator">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CountryRateSelector />
          </div>
        </section>

        {/* ─── WHY FINISH LOGISTICS / MARKETING STATS ─── */}
        <section className="bg-finish-gray-pale py-12 md:py-16" aria-labelledby="why-finish-heading">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 id="why-finish-heading" className="text-2xl sm:text-3xl font-black text-finish-charcoal mb-4">
              {t.whyFinish}
            </h2>
            <p className="text-finish-gray text-sm sm:text-base max-w-2xl mx-auto mb-10 font-medium">
              {t.globalLeaderDesc}
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              {[
                { val: '220+', lbl: t.countriesServed },
                { val: '550M+', lbl: t.parcelsYear },
                { val: '380K+', lbl: t.employeesWordwide },
                { val: '50+', lbl: t.yearsExperience }
              ].map((stat, i) => (
                <div key={i} className="bg-white border border-finish-gray-light rounded-finish p-5 shadow-finish">
                  <p className="text-2xl sm:text-3xl font-black text-finish-red">{stat.val}</p>
                  <p className="text-xs text-finish-gray mt-1 font-bold">{stat.lbl}</p>
                </div>
              ))}
            </div>

            {/* Service Pillars */}
            <div className="grid sm:grid-cols-3 gap-6 text-left">
              {[
                { title: t.airFreight, desc: t.airFreightDesc, icon: Plane },
                { title: t.oceanFreight, desc: t.oceanFreightDesc, icon: Ship },
                { title: t.roadLogistics, desc: t.roadLogisticsDesc, icon: Truck }
              ].map((pillar, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-12 h-12 bg-finish-charcoal rounded-finish flex items-center justify-center flex-shrink-0">
                    <pillar.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-finish-charcoal text-sm mb-1">{pillar.title}</h3>
                    <p className="text-finish-gray text-xs leading-relaxed">{pillar.desc}</p>
                  </div>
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
