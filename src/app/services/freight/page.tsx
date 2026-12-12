import type { Metadata } from 'next'
import Link from 'next/link'
import { Plane, Ship, Truck, ShieldCheck, ArrowRight, CheckCircle, Boxes, Globe2, Gauge } from 'lucide-react'
import { siteConfig } from '@/config/site'
import Reveal from '@/components/ui/Reveal'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'

export const metadata: Metadata = {
  title: 'Global Freight Forwarding & Cargo | Finish Logistics',
  description: 'Air freight, ocean freight, and overland heavy-cargo forwarding solutions engineered for international business by Finish Logistics.',
}

export default function FreightPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 max-w-3xl leading-tight">
            International Freight Forwarding &amp; Heavy Cargo
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Move commercial inventory, palletized freight, and heavy industrial cargo across oceans and continents with dedicated air charters, full container loads, and cross-border road networks.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-14">

        {/* Core Freight Modes */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-2">Multimodal freight modes</h2>
          <p className="text-slate-500 text-sm leading-relaxed max-w-3xl mb-8">
            {siteConfig.name} combines air, ocean, and ground transportation to design end-to-end supply chain routes tailored to your commercial cargo requirements.
          </p>
          <StaggerReveal className="divide-y divide-[var(--fl-border)]">
            {[
              { icon: Plane, title: 'Air freight forwarding', desc: 'Priority, standard, and charter air cargo services connecting major international air hubs within 24–72 hours for high-value and perishable cargo.' },
              { icon: Ship, title: 'Ocean & maritime freight', desc: 'Full Container Load (FCL) and Less than Container Load (LCL) consolidation services across primary global ocean lanes with port-to-port and door delivery.' },
              { icon: Truck, title: 'Overland & rail freight', desc: 'Dedicated full truckload (FTL) and less-than-truckload (LTL) scheduled network covering cross-border arterial routes with bonded transit customs support.' },
            ].map((mode) => (
              <StaggerItem key={mode.title}>
                <div className="flex gap-5 py-6">
                  <mode.icon className="w-5 h-5 text-[var(--fl-orange)] flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{mode.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed">{mode.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </section>

        {/* Specialized Capabilities */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-8">Specialized industrial capabilities</h2>
          <StaggerReveal className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: Gauge, title: 'Temperature-controlled pharma & perishables', desc: 'Active and passive cold-chain systems maintaining strict thermal thresholds (+2°C to +8°C / -20°C) with continuous IoT telemetry data logging.' },
              { icon: ShieldCheck, title: 'Dangerous goods & hazardous cargo (DGR)', desc: 'Certified IATA & IMO dangerous goods handling, compliant hazard labeling, regulatory documentation, and safety escorting.' },
              { icon: Globe2, title: 'Customs brokerage & bonded warehousing', desc: 'In-house licensed customs brokers managing automated duty clearances, transit declarations (T1/T2), and temporary bonded storage.' },
              { icon: Boxes, title: 'Project cargo & out-of-gauge (OOG)', desc: 'Heavy-lift engineering and route survey operations for oversized machinery, industrial turbines, and construction apparatus.' },
            ].map((cap) => (
              <StaggerItem key={cap.title}>
                <div className="border-l-2 border-[var(--fl-orange)] pl-5">
                  <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{cap.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{cap.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerReveal>
        </section>

        {/* Compliance */}
        <section className="border-t border-[var(--fl-border)] pt-10">
          <h3 className="text-base font-semibold text-finish-charcoal mb-6">Freight compliance &amp; bill of lading standards</h3>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              { title: 'Air waybill (AWB) tracking', desc: 'Real-time master and house air waybill tracking directly integrated into Finish Logistics monitoring.' },
              { title: 'IMO maritime declarations', desc: 'Complete marine cargo documentation and container security seals certified before vessel departure.' },
              { title: 'Transit cargo insurance', desc: 'Comprehensive all-risk freight insurance coverage covering maritime and air freight up to full invoice value.' },
              { title: 'Carbon neutral insetting', desc: 'Sustainable Aviation Fuel (SAF) and low-emission maritime container allocation available upon request.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-finish-charcoal text-sm">{item.title}</h4>
                  <p className="text-slate-500 text-xs mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--fl-border)] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-semibold text-finish-charcoal text-base mb-1">Request a commercial freight quote</h3>
            <p className="text-slate-500 text-sm">Contact our freight forwarding specialists for air cargo charters, ocean container allocations, or project cargo logistics.</p>
          </div>
          <div className="flex flex-wrap gap-3 flex-shrink-0">
            <Link href="/tracking" className="inline-flex items-center gap-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm px-5 py-2.5 rounded transition-colors">
              Track shipment <ArrowRight className="w-4 h-4" />
            </Link>
            <a href={`mailto:${siteConfig.supportEmail}`} className="inline-flex items-center gap-2 border border-[var(--fl-border)] text-finish-charcoal hover:border-[var(--fl-orange)] font-semibold text-sm px-5 py-2.5 rounded transition-colors">
              Contact freight desk
            </a>
          </div>
        </section>

      </div>
    </>
  )
}
