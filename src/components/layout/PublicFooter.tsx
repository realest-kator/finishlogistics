import Link from 'next/link'
import Image from 'next/image'
import { siteConfig } from '@/config/site'
import {
  PackagePlus,
  Search,
  User,
  Mail,
  Clock,
} from 'lucide-react'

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
                src="/logo.jpg"
                alt={siteConfig.name}
                width={160}
                height={44}
                unoptimized
                className="h-10 w-auto object-contain rounded"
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
                <Link
                  href="/shipments/new"
                  className="text-slate-300 hover:text-finish-orange font-semibold transition-colors flex items-center gap-1.5"
                >
                  <PackagePlus className="w-3.5 h-3.5 text-finish-orange" />
                  <span>Submit a Package / Consignment</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="text-slate-400 hover:text-finish-orange transition-colors flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  <span>Customer Portal Dashboard</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/tracking"
                  className="text-slate-400 hover:text-finish-orange transition-colors flex items-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5 text-slate-500" />
                  <span>Track &amp; Trace Waybill (AWB)</span>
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
                <Link
                  href="/support/track-and-trace"
                  className="text-slate-400 hover:text-finish-orange transition-colors"
                >
                  Track &amp; Trace Support Guide
                </Link>
              </li>
              <li>
                <Link
                  href="/support/claims"
                  className="text-slate-400 hover:text-finish-orange transition-colors"
                >
                  File a Claims or Dispute Request
                </Link>
              </li>
              <li>
                <Link
                  href="/support/faq"
                  className="text-slate-400 hover:text-finish-orange transition-colors"
                >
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
        </div>

      </div>
    </footer>
  )
}
