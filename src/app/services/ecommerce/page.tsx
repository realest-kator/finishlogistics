import type { Metadata } from 'next'
import Link from 'next/link'
import { ShoppingCart, BarChart2, RefreshCw, Truck, CheckCircle, Globe, Zap, Star, Package } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'E-commerce Logistics & Global Fulfillment | Finish Logistics',
  description: 'Finish Logistics provides end-to-end e-commerce logistics, cross-border fulfillment, and express parcel shipping worldwide.',
}

export default function EcommercePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b-2 border-finish-orange">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center flex-shrink-0">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">E-commerce Logistics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 max-w-3xl leading-tight">
            Global E-commerce Fulfillment & Express Line-Haul Delivery
          </h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            {siteConfig.name} empowers global merchants with rapid order fulfillment, automated tracking updates, and direct delivery across 220+ countries and territories.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">

        {/* What we do */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-3 border-b-2 border-finish-orange pb-2">The Finish Logistics Advantage</h2>
          <p className="text-gray-600 text-sm leading-relaxed max-w-3xl mb-6">
            We partner directly with leading international brands and retailers, warehouse inventories across strategic airport hubs, and provide rapid line-haul transit with guaranteed customs pre-clearance and transparent tracking milestones.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Star,
                title: 'Authenticated Cargo Handling',
                desc: 'Every consignment processed through Finish Logistics hubs undergoes strict physical verification and secure barcoded tracking at each sorting point.',
              },
              {
                icon: Zap,
                title: 'Same-Day Dispatch',
                desc: 'Orders confirmed before 3 PM (local time) are sorted, weighed, and queued for air freight line-haul dispatch the same business day.',
              },
              {
                icon: Globe,
                title: 'Ships to 220+ Countries',
                desc: 'Our global line-haul network delivers to virtually any destination worldwide with end-to-end milestone visibility.',
              },
              {
                icon: RefreshCw,
                title: 'Hassle-Free Returns',
                desc: 'Integrated reverse logistics allow streamlined return collection, inspection, and customer replacement dispatch.',
              },
              {
                icon: BarChart2,
                title: 'Live Order Tracking',
                desc: 'Customers can monitor real-time checkpoint timestamps, line-haul airport transfers, and out-for-delivery milestones 24/7.',
              },
              {
                icon: Package,
                title: 'Protective Packaging',
                desc: 'Fragile, cosmetic, and high-value consignments receive reinforced moisture-resistant packaging for international air transit.',
              },
            ].map(cap => (
              <div key={cap.title} className="bg-white border border-gray-200 rounded p-5 shadow-sm">
                <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center mb-3">
                  <cap.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-bold text-finish-charcoal text-sm mb-2">{cap.title}</h3>
                <p className="text-gray-600 text-xs leading-relaxed">{cap.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Network metrics */}
        <section className="bg-finish-charcoal rounded p-8 text-white border border-slate-700">
          <h2 className="text-xl font-black mb-2 text-center text-white">Why Global Brands Choose Finish Logistics</h2>
          <p className="text-gray-300 text-sm text-center mb-8 max-w-xl mx-auto">
            Our modernized line-haul infrastructure delivers high-velocity parcel distribution with enterprise SLA guarantees.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { val: '220+', label: 'Countries & territories reached' },
              { val: '99.8%', label: 'On-time delivery rate (express)' },
              { val: '500K+', label: 'Active package checkpoints per month' },
              { val: '1–4', label: 'Business days to major worldwide hubs' },
            ].map(stat => (
              <div key={stat.label}>
                <p className="text-3xl font-black text-finish-orange">{stat.val}</p>
                <p className="text-gray-300 text-xs mt-1 leading-tight">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-2 border-finish-orange rounded p-7 text-center bg-finish-orange/5">
          <h3 className="font-black text-finish-charcoal text-lg mb-2">Ready to Book or Track a Consignment?</h3>
          <p className="text-gray-600 text-sm mb-5">
            Experience reliable, fully tracked international delivery powered by Finish Logistics.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/tracking" className="bg-finish-orange text-white font-bold text-sm px-6 py-3 rounded hover:bg-finish-orange-dark transition-colors">
              Track a Consignment
            </Link>
            <Link href="/shipments/new" className="bg-finish-dark text-white font-bold text-sm px-6 py-3 rounded hover:bg-finish-charcoal transition-colors">
              Book Shipment
            </Link>
          </div>
        </section>

      </div>
    </>
  )
}
