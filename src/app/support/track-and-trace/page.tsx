import type { Metadata } from 'next'
import Link from 'next/link'
import { Search, AlertCircle, Clock, CheckCircle, Truck, MapPin } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Track & Trace Help | Finish Logistics',
  description: 'Everything you need to know about tracking your Finish Logistics shipment(s). Learn how tracking works, what each status means, and what to do when questions arise.',
}

const STATUSES = [
  { status: 'Shipment Created', icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200', desc: 'Your shipment has been registered and a tracking number has been issued. The package is queued for physical induction.' },
  { status: 'Verified & Weighed', icon: Truck, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200', desc: 'Our intake facility has physically weighed and verified the dimensions and prepared line-haul documentation.' },
  { status: 'Sorted at Hub', icon: MapPin, color: 'text-purple-600', bg: 'bg-purple-50 border-purple-200', desc: 'Your shipment has arrived at a Finish Logistics gateway or sorting facility. It is being processed for airport transfer.' },
  { status: 'In Transit', icon: Truck, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', desc: 'The shipment is actively moving between line-haul nodes by air or multimodal freight.' },
  { status: 'Out for Delivery', icon: Truck, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', desc: 'A regional delivery courier has loaded the package for last-mile drop-off at the destination address.' },
  { status: 'Delivered', icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200', desc: 'The shipment has been successfully delivered and signed for.' },
  { status: 'Exception', icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-200', desc: 'A temporary hold has occurred (customs inspection, address clarification, or payment adjustment). Inspect the detailed event log.' },
]

export default function TrackAndTraceHelpPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-12 border-b-2 border-finish-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center">
              <Search className="w-5 h-5 text-white" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">Support Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">Track &amp; Trace Help</h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            Real-time package tracking is at the core of {siteConfig.name}. This guide explains how our live checkpoint dispatch system operates and what each milestone status signifies.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">

        {/* How to track */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-6 border-b-2 border-finish-orange pb-2">How to Track Your Shipment</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { step: '01', title: 'Locate Your Tracking Number', body: 'Your tracking number is generated at booking time and sent to your email. It begins with FNS or your custom waybill format.' },
              { step: '02', title: 'Enter on Tracking Portal', body: 'Navigate to the tracking search input on our homepage or tracking portal and submit your identifier.' },
              { step: '03', title: 'Inspect Checkpoint Milestones', body: 'Review line-haul movements, airport scans, verified weights, and estimated delivery dates in real time.' },
            ].map(item => (
              <div key={item.step} className="bg-white border border-gray-200 rounded p-5 shadow-sm">
                <div className="text-3xl font-black text-finish-orange opacity-40 mb-2">{item.step}</div>
                <h3 className="font-bold text-finish-charcoal text-sm mb-2">{item.title}</h3>
                <p className="text-gray-600 text-xs leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Tracking number formats */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-4 border-b-2 border-finish-orange pb-2">Tracking Number Formats</h2>
          <div className="bg-white border border-gray-200 rounded p-6 shadow-sm">
            <p className="text-gray-600 text-sm mb-4">Finish Logistics assigns standardized tracking identifiers across all service categories:</p>
            <div className="space-y-3">
              {[
                { label: 'Standard Express Waybill', example: 'FNS-928472910', note: 'Standard air express shipment identifier' },
                { label: 'Priority Freight Shipment', example: 'FNS829103847', note: 'Palletized & cargo line-haul airway bill' },
                { label: 'E-commerce Tracked Parcel', example: 'FNS-EXP-77291', note: 'Cross-border direct merchant package' },
              ].map(fmt => (
                <div key={fmt.label} className="flex items-start gap-4 p-3 bg-gray-50 border border-gray-200 rounded">
                  <div className="flex-shrink-0">
                    <code className="text-finish-orange font-mono font-bold text-sm">{fmt.example}</code>
                  </div>
                  <div>
                    <p className="font-bold text-finish-charcoal text-xs">{fmt.label}</p>
                    <p className="text-gray-500 text-xs">{fmt.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Status explanations */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-4 border-b-2 border-finish-orange pb-2">What Each Status Means</h2>
          <div className="space-y-3">
            {STATUSES.map(item => (
              <div key={item.status} className={`border rounded p-4 flex items-start gap-4 ${item.bg}`}>
                <item.icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${item.color}`} />
                <div>
                  <p className={`font-bold text-sm ${item.color}`}>{item.status}</p>
                  <p className="text-gray-700 text-xs mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Troubleshooting */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-4 border-b-2 border-finish-orange pb-2">Common Tracking Questions</h2>
          <div className="space-y-4">
            {[
              { q: 'My tracking number is not showing results', a: 'Please allow up to 1-2 hours after label creation for the initial hub scan to reflect in the active tracking database.' },
              { q: 'Tracking has not updated for 24 hours', a: 'During long-haul international air flights, status updates occur upon landing and customs intake at the destination sorting hub.' },
              { q: 'The tracking shows "Delivered" but I have not received the parcel', a: 'Check with building reception, mailrooms, or neighbors. If unresolved, contact our customer support immediately for courier dispatch verification.' },
              { q: 'What does "Price Adjustment" or "Verification Hold" mean?', a: 'When verified scale weight exceeds initial booking estimates, an automatic adjustment invoice is issued before final dispatch.' },
            ].map(item => (
              <div key={item.q} className="bg-white border border-gray-200 rounded p-5 shadow-sm">
                <p className="font-bold text-finish-charcoal text-sm mb-2 flex items-center gap-2">
                  <span className="text-finish-orange font-bold">Q.</span> {item.q}
                </p>
                <p className="text-gray-600 text-sm leading-relaxed pl-5">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="bg-finish-charcoal rounded p-6 text-white text-center border border-slate-700">
          <Clock className="w-8 h-8 mx-auto mb-3 text-finish-orange" />
          <h3 className="font-black text-lg mb-2">Need Further Support?</h3>
          <p className="text-gray-300 text-sm mb-4">Our logistics operations support desk is available to assist with active shipments.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/support/faq" className="bg-white text-finish-charcoal font-bold text-sm px-5 py-2.5 rounded hover:bg-gray-100 transition-colors">
              Browse FAQs
            </Link>
            <Link href="/support/claims" className="bg-finish-orange text-white font-bold text-sm px-5 py-2.5 rounded hover:bg-finish-orange-dark transition-colors">
              File a Claim
            </Link>
          </div>
        </section>

      </div>
    </>
  )
}
