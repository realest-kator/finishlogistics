import type { Metadata } from 'next'
import Link from 'next/link'
import { Package, Clock, ShieldCheck, Globe, CheckCircle, ArrowRight, Zap, MapPin, Truck } from 'lucide-react'
import Reveal from '@/components/ui/Reveal'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'

export const metadata: Metadata = {
  title: 'Parcel Delivery Services | Finish Logistics',
  description: 'Fast, secure, and reliable door-to-door express parcel delivery services to over 20 countries worldwide with Finish Logistics.',
}

export default function ParcelDeliveryPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 max-w-3xl leading-tight">
            International Parcel &amp; Express Courier Delivery
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            From single express envelopes to high-value retail merchandise, Finish Logistics delivers your packages across Europe and North America with speed, precision, and continuous end-to-end tracking.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-14">

        {/* Delivery Options */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-2">Tailored express delivery options</h2>
          <p className="text-slate-500 text-sm leading-relaxed max-w-3xl mb-8">
            Choose the transit speed and handling protocols that fit your timeline and budget. All options include door-to-door courier dispatch, digital signature capture, and automated milestone notifications.
          </p>
          <StaggerReveal className="divide-y divide-[var(--fl-border)]">
            {[
              { icon: Zap, title: 'Finish Express Worldwide', desc: 'Time-critical international delivery by the end of the next possible business day across global metropolitan commercial hubs.' },
              { icon: Clock, title: 'Time-definite delivery (9:00 / 12:00)', desc: 'Guaranteed delivery before 9:00 AM or 12:00 PM for urgent commercial contracts, legal documentation, and priority shipments.' },
              { icon: Globe, title: 'Economy Select Overland', desc: 'Cost-effective cross-border road transit for non-urgent parcels throughout regional economic corridors and domestic routes.' },
              { icon: ShieldCheck, title: 'Signature & ID verification', desc: 'Secure direct handover with recipient photo ID verification, photographic proof-of-delivery, and instant electronic signature confirmation.' },
              { icon: MapPin, title: 'Flexible on-demand delivery', desc: 'Recipients can easily reroute parcels, schedule delivery windows, or select secure pickup locker locations while in transit.' },
              { icon: Truck, title: 'Reverse logistics & returns', desc: 'Pre-printed return labels and scheduled courier pickups for seamless e-commerce customer product returns.' },
            ].map((feature) => (
              <StaggerItem key={feature.title}>
                <div className="flex gap-5 py-5">
                  <feature.icon className="w-5 h-5 text-[var(--fl-orange)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{feature.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </section>

        {/* Packaging guidelines */}
        <section className="border-t border-[var(--fl-border)] pt-10">
          <h2 className="text-xl font-semibold text-finish-charcoal mb-6">Standard packaging &amp; weight guidelines</h2>
          <div className="divide-y divide-[var(--fl-border)]">
            {[
              { title: 'Finish Express Envelope', desc: 'Up to 300g (approx. 30 A4 pages). Ideal for urgent commercial documents and contracts.' },
              { title: 'Standard Courier Flyer Bag', desc: 'Up to 2.0 kg. Weather-resistant packaging for clothing, cosmetics, and lightweight items.' },
              { title: 'Medium Shipping Boxes (Box 2–5)', desc: 'Up to 15 kg. Double-wall corrugated cardboard for electronics and retail merchandise.' },
              { title: 'Heavy Parcels & Bulk Cartons', desc: 'Up to 70 kg per piece. Requires strapping and standard palletized handling if exceeding limits.' },
            ].map((spec) => (
              <div key={spec.title} className="flex items-start gap-3 py-4">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-finish-charcoal text-sm">{spec.title}</h3>
                  <p className="text-slate-500 text-sm mt-0.5">{spec.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--fl-border)] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-semibold text-finish-charcoal text-base mb-1">Ready to dispatch your package?</h3>
            <p className="text-slate-500 text-sm">Book doorstep pickup or track an active consignment in real time.</p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link href="/tracking" className="inline-flex items-center gap-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm px-5 py-2.5 rounded transition-colors">
              Track consignment <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/shipments/new" className="inline-flex items-center gap-2 border border-[var(--fl-border)] text-finish-charcoal hover:border-[var(--fl-orange)] font-semibold text-sm px-5 py-2.5 rounded transition-colors">
              Book shipment
            </Link>
          </div>
        </section>

      </div>
    </>
  )
}
