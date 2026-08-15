import Link from 'next/link'
import Image from 'next/image'
import { siteConfig } from '@/config/site'
import {
  PackagePlus,
  Search,
  User,
  CheckCircle,
  ArrowRight,
  Mail,
  Clock,
} from 'lucide-react'

export default function PublicFooter() {
  return (
    <footer className="bg-slate-900 text-white border-t-2 border-finish-orange" role="contentinfo">
      
      {/* ─── HIGHLIGHTED CALLOUT / ACTION BANNER ─── */}
      <div className="border-b border-slate-800 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
            
            <div className="space-y-2 text-center md:text-left max-w-2xl">
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Ready to Send Documents, Commercial Cargo, or Parcels?
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Submit your consignment declaration online for fast processing, electronic airway bill generation, and verified door-to-door tracking.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto flex-shrink-0">
              <Link
                href="/shipments/new"
                id="footer-submit-shipment-cta"
                className="w-full sm:w-auto bg-finish-orange hover:bg-finish-orange-dark text-white font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-lg hover:shadow-orange-500/20 transition-all flex items-center justify-center gap-2 group"
              >
                <PackagePlus className="w-4 h-4" />
                <span>Submit Shipment</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/tracking"
                className="w-full sm:w-auto border border-slate-600 hover:border-slate-400 bg-slate-800/80 hover:bg-slate-800 text-white font-semibold text-xs uppercase tracking-wider px-5 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4 text-finish-orange" />
                <span>Track Consignment</span>
              </Link>
            </div>

          </div>
        </div>
      </div>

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
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-finish-orange"></span>
              <span>Customer Portal &amp; Booking</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link
                  href="/shipments/new"
                  className="text-slate-300 hover:text-finish-orange font-bold transition-colors flex items-center gap-1.5"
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
            <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-finish-orange"></span>
              <span>Customer Support &amp; Help</span>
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

        {/* ─── BOTTOM LEGAL / STANDARDS BAR ─── */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-finish-orange" />
            <span>ICAO &amp; IATA Certified Commercial Cargo Standards</span>
          </div>
          <p>
            &copy; {new Date().getFullYear()} {siteConfig.companyName}. All rights reserved.
          </p>
        </div>

      </div>
    </footer>
  )
}
