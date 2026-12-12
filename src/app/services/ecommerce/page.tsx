import type { Metadata } from 'next'
import Link from 'next/link'
import { ShoppingCart, BarChart2, RefreshCw, Truck, CheckCircle, Globe, Zap, Package } from 'lucide-react'
import { siteConfig } from '@/config/site'
import Reveal from '@/components/ui/Reveal'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'

export const metadata: Metadata = {
  title: 'E-commerce Logistics & Global Fulfillment | Finish Logistics',
  description: 'Finish Logistics provides end-to-end e-commerce logistics, cross-border fulfillment, and express parcel shipping worldwide.',
}

export default function EcommercePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 max-w-3xl leading-tight">
            Global E-commerce Fulfillment &amp; Express Delivery
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            {siteConfig.name} empowers global merchants with rapid order fulfillment, automated tracking updates, and direct delivery across Europe and North America.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-14">

        {/* Capabilities */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-2">The {siteConfig.name} advantage</h2>
          <p className="text-slate-500 text-sm leading-relaxed max-w-3xl mb-8">
            We partner directly with international brands and retailers, provide rapid line-haul transit with guaranteed customs pre-clearance, and transparent tracking milestones.
          </p>
          <StaggerReveal className="divide-y divide-[var(--fl-border)]">
            {[
              { icon: Zap, title: 'Same-day dispatch', desc: 'Orders confirmed before 3 PM (local time) are sorted, weighed, and queued for air freight line-haul dispatch the same business day.' },
              { icon: Globe, title: 'Ships to 20+ countries', desc: 'Our line-haul network covers Europe and North America with end-to-end milestone visibility on every consignment.' },
              { icon: RefreshCw, title: 'Hassle-free returns', desc: 'Integrated reverse logistics allow streamlined return collection, inspection, and customer replacement dispatch.' },
              { icon: BarChart2, title: 'Live order tracking', desc: 'Customers can monitor real-time checkpoint timestamps, line-haul airport transfers, and out-for-delivery milestones 24/7.' },
              { icon: Package, title: 'Protective packaging', desc: 'Fragile, cosmetic, and high-value consignments receive reinforced moisture-resistant packaging for international air transit.' },
              { icon: ShoppingCart, title: 'Authenticated cargo handling', desc: 'Every consignment processed through Finish Logistics hubs undergoes strict physical verification and secure barcoded tracking at each sorting point.' },
            ].map(cap => (
              <StaggerItem key={cap.title}>
                <div className="flex gap-5 py-5">
                  <cap.icon className="w-5 h-5 text-[var(--fl-orange)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{cap.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{cap.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </section>

        {/* Rate calculator embed */}
        <section className="border-t border-[var(--fl-border)] pt-10">
          <h2 className="text-xl font-semibold text-finish-charcoal mb-2">Calculate your shipping rate</h2>
          <p className="text-slate-500 text-sm mb-6">Select your destination and package weight to get an instant estimate.</p>
          <Link
            href="/#calculator"
            className="inline-flex items-center gap-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm px-5 py-2.5 rounded transition-colors"
          >
            Open rate calculator
          </Link>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--fl-border)] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-semibold text-finish-charcoal text-base mb-1">Ready to book or track a consignment?</h3>
            <p className="text-slate-500 text-sm">Experience reliable, fully tracked international delivery powered by {siteConfig.name}.</p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link href="/tracking" className="inline-flex items-center gap-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm px-5 py-2.5 rounded transition-colors">
              Track a consignment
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
