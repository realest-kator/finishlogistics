'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
  ArrowLeft,
  Globe,
  ArrowRight,
  Send,
} from 'lucide-react'
import LocationSelector from './LocationSelector'
import { siteConfig } from '@/config/site'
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

  const whatsappHref =
    siteConfig.whatsappNumber
      ? `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(siteConfig.whatsappMessage)}`
      : null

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
                <ArrowLeft className="w-5 h-5 text-slate-400" />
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
              className="hidden lg:flex items-center gap-1 text-sm font-medium ml-2"
            >
              <Link
                href="/tracking"
                className={`px-3 py-2 transition-colors ${
                  pathname === '/tracking' || pathname.startsWith('/tracking/')
                    ? 'text-white border-b-2 border-finish-orange pb-0.5'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Track
              </Link>

              <Link
                href="/services/freight"
                className={`px-3 py-2 transition-colors ${
                  pathname.startsWith('/services')
                    ? 'text-white border-b-2 border-finish-orange pb-0.5'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Services
              </Link>

              <Link
                href="/dashboard"
                className={`px-3 py-2 transition-colors ${
                  pathname === '/dashboard'
                    ? 'text-white border-b-2 border-finish-orange pb-0.5'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Customer portal
              </Link>
            </nav>
          </div>

          {/* Right side controls (Desktop) */}
          <div className="hidden sm:flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-800 border border-slate-700 px-2.5 py-1.5 rounded text-xs font-medium text-white">
              <Globe className="w-3.5 h-3.5 text-finish-orange flex-shrink-0" />
              <select
                value={currentLocale}
                onChange={(e) => handleLocaleChange(e.target.value as Locale)}
                className="bg-transparent text-white cursor-pointer focus:outline-none pr-1 text-xs"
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

            {/* CTA: Submit shipment */}
            <Link
              href="/shipments/new"
              id="header-submit-shipment-btn"
              className={`flex items-center gap-2 font-semibold text-sm px-4 py-2 rounded transition-all duration-200 ${
                isSubmitPage
                  ? 'bg-slate-800 text-white ring-2 ring-finish-orange'
                  : 'bg-finish-orange hover:bg-finish-orange-dark text-white active:scale-95'
              }`}
            >
              <Send className="w-4 h-4 text-white" />
              <span>Submit shipment</span>
            </Link>
          </div>

          {/* Mobile Right Controls: Language + Hamburger */}
          <div className="flex sm:hidden items-center gap-2">
            <div className="flex items-center bg-slate-800 border border-slate-700 px-2 py-1 rounded text-xs font-medium text-white">
              <Globe className="w-3 h-3 text-finish-orange mr-1" />
              <select
                value={currentLocale}
                onChange={(e) => handleLocaleChange(e.target.value as Locale)}
                className="bg-transparent text-white cursor-pointer focus:outline-none text-[11px]"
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
              className="p-2 rounded text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-finish-orange"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-900 border-t border-slate-800 text-white shadow-2xl px-4 pt-3 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-200">

          {/* Orange CTA */}
          <Link
            href="/shipments/new"
            onClick={() => setMobileMenuOpen(false)}
            className="w-full flex items-center justify-center gap-2 bg-finish-orange hover:bg-finish-orange-dark text-white font-semibold text-sm py-3 px-4 rounded transition-all"
          >
            <Send className="w-4 h-4" />
            <span>Submit new shipment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {/* Navigation Links */}
          <div className="space-y-1 text-sm font-medium text-slate-200">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded transition-colors ${
                pathname === '/' ? 'bg-slate-800 text-white font-semibold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span>Home</span>
            </Link>

            <Link
              href="/tracking"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded transition-colors ${
                pathname.startsWith('/tracking') ? 'bg-slate-800 text-white font-semibold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span>Track package</span>
            </Link>

            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded transition-colors ${
                pathname === '/dashboard' ? 'bg-slate-800 text-white font-semibold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span>Customer portal</span>
            </Link>

            <Link
              href="/services/freight"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center justify-between p-2.5 rounded transition-colors ${
                pathname.startsWith('/services') ? 'bg-slate-800 text-white font-semibold' : 'hover:bg-slate-800/60'
              }`}
            >
              <span>Logistics services</span>
            </Link>
          </div>

          {/* WhatsApp link (env-driven) */}
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-2.5 py-2 rounded hover:bg-slate-800/60 transition-colors"
            >
              {/* WhatsApp inline SVG */}
              <svg
                role="img"
                aria-label="WhatsApp"
                viewBox="0 0 24 24"
                className="w-4 h-4 text-green-400 fill-current flex-shrink-0"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
              <span>WhatsApp support</span>
            </a>
          )}

          {/* Mobile Country Location Selector */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Your detected location</span>
            <LocationSelector defaultCountry={country} variant="header" />
          </div>

        </div>
      )}
    </header>
  )
}
