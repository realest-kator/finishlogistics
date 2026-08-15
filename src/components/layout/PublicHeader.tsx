'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Search,
  Send,
  User,
  Truck,
  Menu,
  X,
  ArrowLeft,
  Globe,
  ArrowRight,
} from 'lucide-react'
import LocationSelector from './LocationSelector'
import type { Locale } from '@/lib/i18n'

interface PublicHeaderProps {
  detectedCountry?: { code: string; name: string }
  locale?: Locale
  onLocaleChange?: (locale: Locale) => void
  showBackArrow?: boolean
  backHref?: string
}

export default function PublicHeader({
  detectedCountry,
  locale,
  onLocaleChange,
  showBackArrow,
  backHref = '/',
}: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [internalLocale, setInternalLocale] = useState<Locale>(locale || 'en')
  const rawPathname = usePathname()
  const pathname = rawPathname ?? ''
  const country = detectedCountry || { code: 'NG', name: 'Nigeria' }

  const currentLocale = locale || internalLocale
  const handleLocaleChange = (newLoc: Locale) => {
    setInternalLocale(newLoc)
    if (onLocaleChange) {
      onLocaleChange(newLoc)
    }
  }

  const isSubmitPage = pathname === '/shipments/new'
  const isHomePage = pathname === '/'
  const shouldShowBack = showBackArrow ?? !isHomePage

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-50 shadow-md" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo, Back Arrow & Brand */}
          <div className="flex items-center gap-3 sm:gap-6">
            {shouldShowBack && (
              <Link
                href={backHref}
                className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-center flex-shrink-0"
                aria-label="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-finish-orange" />
              </Link>
            )}

            <Link
              href="/"
              aria-label="Finish Logistics - Return to homepage"
              className="flex items-center flex-shrink-0"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Image
                src="/logo.png"
                alt="Finish Logistics"
                width={160}
                height={44}
                priority
                unoptimized
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-1 text-xs font-bold uppercase tracking-wider ml-2"
            >
              <Link
                href="/tracking"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  pathname === '/tracking' || pathname.startsWith('/tracking/')
                    ? 'text-finish-orange bg-slate-800'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Search className="w-3.5 h-3.5 text-finish-orange" />
                <span>Track</span>
              </Link>

              <Link
                href="/services/freight"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  pathname.startsWith('/services')
                    ? 'text-finish-orange bg-slate-800'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Truck className="w-3.5 h-3.5 text-finish-orange" />
                <span>Services</span>
              </Link>

              <Link
                href="/dashboard"
                className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                  pathname === '/dashboard'
                    ? 'text-finish-orange bg-slate-800'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <User className="w-3.5 h-3.5 text-finish-orange" />
                <span>Customer Portal</span>
              </Link>
            </nav>
          </div>

          {/* Right side controls (Desktop) */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-bold text-white">
              <Globe className="w-3.5 h-3.5 text-finish-orange flex-shrink-0" />
              <select
                value={currentLocale}
                onChange={(e) => handleLocaleChange(e.target.value as Locale)}
                className="bg-transparent text-white font-bold cursor-pointer focus:outline-none pr-1 text-xs"
                aria-label="Select Language"
              >
                <option value="en" className="bg-slate-900 text-white">English (EN)</option>
                <option value="es" className="bg-slate-900 text-white">Español (ES)</option>
                <option value="fr" className="bg-slate-900 text-white">Français (FR)</option>
                <option value="ko" className="bg-slate-900 text-white">한국어 (KO)</option>
              </select>
            </div>

            {/* Location Selector */}
            <LocationSelector defaultCountry={country} variant="header" />

            {/* Prominent Header CTA: Submit Shipment */}
            <Link
              href="/shipments/new"
              id="header-submit-shipment-btn"
              className={`flex items-center gap-2 font-bold text-xs uppercase tracking-wider px-4 py-2 rounded-lg shadow-sm transition-all duration-200 ${
                isSubmitPage
                  ? 'bg-slate-800 text-white ring-2 ring-finish-orange'
                  : 'bg-finish-orange hover:bg-finish-orange-dark text-white hover:shadow-md active:scale-95'
              }`}
            >
              <Send className="w-4 h-4 text-white" />
              <span>Submit Shipment</span>
            </Link>
          </div>

          {/* Mobile Right Controls: Language + Hamburger */}
          <div className="flex sm:hidden items-center gap-2">
            {/* Compact Mobile Language Selector */}
            <div className="flex items-center bg-slate-800 border border-slate-700 px-2 py-1 rounded text-xs font-bold text-white">
              <Globe className="w-3 h-3 text-finish-orange mr-1" />
              <select
                value={currentLocale}
                onChange={(e) => handleLocaleChange(e.target.value as Locale)}
                className="bg-transparent text-white font-bold cursor-pointer focus:outline-none text-[11px]"
                aria-label="Select Language"
              >
                <option value="en" className="bg-slate-900 text-white">EN</option>
                <option value="es" className="bg-slate-900 text-white">ES</option>
                <option value="fr" className="bg-slate-900 text-white">FR</option>
                <option value="ko" className="bg-slate-900 text-white">KO</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-finish-orange"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer / Slide-Down Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-t border-slate-800 text-white shadow-2xl px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">
          
          {/* Prominent Mobile CTA */}
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-wider text-finish-orange bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                Customer Portal
              </span>
              <span className="text-[10px] text-slate-400 font-semibold">Fast International Dispatch</span>
            </div>
            <Link
              href="/shipments/new"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 bg-finish-orange hover:bg-finish-orange-dark text-white font-black text-xs uppercase tracking-wider py-3 px-4 rounded-lg shadow-sm transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Submit New Shipment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Navigation Links List */}
          <div className="space-y-1 text-sm font-semibold text-slate-200">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors ${
                pathname === '/' ? 'bg-slate-800 text-finish-orange font-bold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span>Home Overview</span>
            </Link>

            <Link
              href="/tracking"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors ${
                pathname.startsWith('/tracking') ? 'bg-slate-800 text-finish-orange font-bold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-finish-orange" />
                <span>Track Package</span>
              </span>
            </Link>

            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors ${
                pathname === '/dashboard' ? 'bg-slate-800 text-finish-orange font-bold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <User className="w-4 h-4 text-finish-orange" />
                <span>Customer Portal</span>
              </span>
            </Link>

            <Link
              href="/services/freight"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded-lg transition-colors ${
                pathname.startsWith('/services') ? 'bg-slate-800 text-finish-orange font-bold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-finish-orange" />
                <span>Logistics Services</span>
              </span>
            </Link>
          </div>

          {/* Mobile Country Location Selector */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Your Detected Location</span>
            <LocationSelector defaultCountry={country} variant="header" />
          </div>

        </div>
      )}
    </header>
  )
}
