import type { Metadata } from 'next'
import Link from 'next/link'
import { Package, Clock, ShieldCheck, Globe, CheckCircle, ArrowRight, Zap, MapPin, Truck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Parcel Delivery Services | Finish Logistics',
  description: 'Fast, secure, and reliable door-to-door express parcel delivery services to over 220 countries and territories worldwide with Finish Logistics.',
}

export default function ParcelDeliveryPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b-4 border-finish-yellow">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-finish-yellow text-finish-charcoal rounded flex items-center justify-center flex-shrink-0 font-bold">
              <Package className="w-5 h-5" />
            </div>
            <span className="text-finish-yellow text-xs font-bold uppercase tracking-widest">Global Courier & Express</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 max-w-3xl leading-tight">
            International Parcel & Express Courier Delivery
          </h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            From single express envelopes to high-value retail merchandise and cosmetics parcels, Finish Logistics delivers your packages across 220+ countries with speed, precision, and continuous end-to-end tracking.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* Core Capabilities */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-3 border-b-2 border-finish-yellow pb-2">
            Tailored Express Delivery Options
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed max-w-3xl mb-6">
            Choose the transit speed and handling protocols that fit your timeline and budget. All parcel delivery options include door-to-door courier dispatch, digital signature capture, and automated milestone notifications.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Zap,
                title: 'Finish Express Worldwide',
                desc: 'Time-critical international delivery by the end of the next possible business day across global metropolitan commercial hubs.',
              },
              {
                icon: Clock,
                title: 'Time-Definite Delivery (9:00 / 12:00)',
                desc: 'Guaranteed delivery before 9:00 AM or 12:00 PM for urgent commercial contracts, legal documentation, and priority shipments.',
              },
              {
                icon: Globe,
                title: 'Economy Select Overland',
                desc: 'Cost-effective cross-border road transit for non-urgent parcels throughout regional economic corridors and domestic routes.',
              },
              {
                icon: ShieldCheck,
                title: 'Signature & ID Verification',
                desc: 'Secure direct handover with recipient photo ID verification, photographic proof-of-delivery, and instant electronic signature confirmation.',
              },
              {
                icon: MapPin,
                title: 'Flexible On-Demand Delivery',
                desc: 'Recipients can easily reroute parcels, schedule delivery windows, or select secure pickup locker locations while in transit.',
              },
              {
                icon: Truck,
                title: 'Reverse Logistics & Returns',
                desc: 'Pre-printed return labels and scheduled courier pickups for seamless e-commerce customer product returns.',
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white border border-finish-gray-light rounded-finish p-5 shadow-finish hover:shadow-finish-md transition-shadow">
                <div className="w-10 h-10 bg-finish-yellow text-finish-charcoal rounded flex items-center justify-center mb-3">
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-finish-charcoal text-sm mb-2">{feature.title}</h3>
                <p className="text-finish-gray text-xs leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Global Network Stats */}
        <section className="bg-finish-yellow rounded-finish p-8 text-finish-charcoal border border-finish-yellow-dark">
          <h2 className="text-xl font-black mb-2 text-center">Global Delivery Network by the Numbers</h2>
          <p className="text-finish-charcoal/80 text-sm text-center mb-8 max-w-xl mx-auto">
            High performance standards backed by worldwide logistics hubs, bonded clearance facilities, and dedicated transport routes.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { val: '220+', label: 'Countries & territories reached' },
              { val: '99.8%', label: 'On-time delivery performance' },
              { val: '24/7', label: 'Real-time telemetry & tracking' },
              { val: '1–3 Days', label: 'Average global express transit' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl font-black text-finish-red">{stat.val}</p>
                <p className="text-finish-charcoal font-semibold text-xs mt-1 leading-tight">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Packaging & Standards */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-4 border-b-2 border-finish-yellow pb-2">
            Standard Packaging & Weight Guidelines
          </h2>
          <div className="bg-white border border-finish-gray-light rounded-finish p-6 shadow-finish">
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { title: 'Finish Express Envelope', desc: 'Up to 300g (approx. 30 A4 pages). Ideal for urgent commercial documents and contracts.' },
                { title: 'Standard Courier Flyer Bag', desc: 'Up to 2.0 kg. Weather-resistant packaging for clothing, cosmetics, and lightweight items.' },
                { title: 'Medium Shipping Boxes (Box 2–5)', desc: 'Up to 15 kg. Double-wall corrugated cardboard for electronics and retail merchandise.' },
                { title: 'Heavy Parcels & Bulk Cartons', desc: 'Up to 70 kg per piece. Requires strapping and standard palletized handling if exceeding limits.' },
              ].map((spec) => (
                <div key={spec.title} className="border-b border-finish-gray-light pb-3 last:border-0 last:pb-0">
                  <h3 className="font-bold text-finish-charcoal text-sm mb-1">{spec.title}</h3>
                  <p className="text-xs text-finish-gray flex items-start gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-600 flex-shrink-0 mt-0.5" />
                    {spec.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-2 border-finish-yellow rounded-finish p-7 text-center bg-finish-yellow/10">
          <h3 className="font-black text-finish-charcoal text-lg mb-2">Ready to Dispatch Your Package?</h3>
          <p className="text-finish-gray text-sm mb-5 max-w-lg mx-auto">
            Generate an instant quote, book doorstep pickup, or enter a consignment number to monitor active movements in real time.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/tracking" className="btn-finish-red text-xs px-6 py-3 inline-flex items-center gap-2">
              Track Consignment <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/support/locations" className="btn-finish-outline text-xs px-6 py-3">
              Find Drop-Off Locations
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
