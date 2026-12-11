import Link from 'next/link'
import Image from 'next/image'
import { siteConfig } from '@/config/site'
import { Mail, Clock, Instagram, Facebook, Twitter } from 'lucide-react'

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}

export default function PublicFooter() {
  return (
    <footer className="bg-slate-900 text-white border-t-2 border-finish-orange" role="contentinfo">

      {/* ─── MAIN FOOTER NAVIGATION GRID ─── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">

          {/* Brand & Contact Info */}
          <div className="space-y-4">
            <div>
              <Image
                src="/logo.png"
                alt={siteConfig.name}
                width={160}
                height={44}
                unoptimized
                className="h-10 w-auto object-contain brightness-0 invert"
              />
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              {siteConfig.name} is a global leader in time-critical international air express, commercial cargo forwarding, and customs clearance solutions.
            </p>

            <div className="pt-2 space-y-2 text-xs text-slate-400 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-finish-orange flex-shrink-0" />
                <a
                  href={`mailto:${siteConfig.supportEmail}`}
                  className="text-slate-300 hover:text-finish-orange transition-colors truncate"
                >
                  {siteConfig.supportEmail}
                </a>
              </div>
              {siteConfig.whatsappNumber && (
                <div className="flex items-center gap-2">
                  <WhatsAppIcon />
                  <a
                    href={`https://wa.me/${siteConfig.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(siteConfig.whatsappMessage || 'Hello, I need help with my shipment.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 hover:text-[#25D366] transition-colors"
                  >
                    WhatsApp us
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="w-4 h-4 text-finish-orange flex-shrink-0" />
                <span>24/7 Customer Support Desk</span>
              </div>
            </div>
          </div>

          {/* Customer Portal & Booking Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Customer Portal &amp; Booking
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/shipments/new" className="text-slate-300 hover:text-finish-orange font-semibold transition-colors">
                  Submit a Package / Consignment
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-400 hover:text-finish-orange transition-colors">
                  Customer Portal Dashboard
                </Link>
              </li>
              <li>
                <Link href="/tracking" className="text-slate-400 hover:text-finish-orange transition-colors">
                  Track &amp; Trace Waybill (AWB)
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Help */}
          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-4">
              Customer Support &amp; Help
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/support/track-and-trace" className="text-slate-400 hover:text-finish-orange transition-colors">
                  Track &amp; Trace Support Guide
                </Link>
              </li>
              <li>
                <Link href="/support/claims" className="text-slate-400 hover:text-finish-orange transition-colors">
                  File a Claims or Dispute Request
                </Link>
              </li>
              <li>
                <Link href="/support/faq" className="text-slate-400 hover:text-finish-orange transition-colors">
                  Frequently Asked Questions (FAQ)
                </Link>
              </li>
            </ul>
          </div>

        </div>

        {/* ─── BOTTOM LEGAL BAR ─── */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.companyName}. All rights reserved.
          </p>
          {/* Social links — only render when env vars are set */}
          {(siteConfig.instagramUrl || siteConfig.facebookUrl || siteConfig.twitterUrl || siteConfig.whatsappNumber) && (
            <div className="flex items-center gap-3">
              {siteConfig.instagramUrl && (
                <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram"
                  className="text-slate-500 hover:text-white transition-colors">
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {siteConfig.facebookUrl && (
                <a href={siteConfig.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook"
                  className="text-slate-500 hover:text-white transition-colors">
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {siteConfig.twitterUrl && (
                <a href={siteConfig.twitterUrl} target="_blank" rel="noopener noreferrer" aria-label="Twitter / X"
                  className="text-slate-500 hover:text-white transition-colors">
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {siteConfig.whatsappNumber && (
                <a
                  href={`https://wa.me/${siteConfig.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(siteConfig.whatsappMessage || '')}`}
                  target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                  className="text-slate-500 hover:text-[#25D366] transition-colors">
                  <WhatsAppIcon />
                </a>
              )}
            </div>
          )}
        </div>

      </div>
    </footer>
  )
}
