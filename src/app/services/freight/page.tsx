import type { Metadata } from 'next'
import Link from 'next/link'
import { Plane, Ship, Truck, ShieldCheck, ArrowRight, CheckCircle, Boxes, Globe2, Gauge } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Global Freight Forwarding & Cargo | Finish Logistics',
  description: 'Air freight, ocean freight, and overland heavy-cargo forwarding solutions engineered for international business by Finish Logistics.',
}

export default function FreightPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b-2 border-finish-orange">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-finish-orange text-white rounded flex items-center justify-center flex-shrink-0 font-bold">
              <Boxes className="w-5 h-5" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">Heavy Cargo & Multimodal Logistics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 max-w-3xl leading-tight">
            International Freight Forwarding &amp; Heavy Cargo
          </h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            Move commercial inventory, palletized freight, and heavy industrial cargo across oceans and continents with dedicated air charters, full container loads (FCL), and cross-border road networks.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* Core Freight Modes */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-3 border-b-2 border-finish-orange pb-2">
            Multimodal Freight Modes
          </h2>
          <p className="text-gray-600 text-sm leading-relaxed max-w-3xl mb-6">
            Finish Logistics combines air, ocean, and ground transportation to design end-to-end supply chain routes tailored to your commercial cargo requirements.
          </p>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              {
                icon: Plane,
                title: 'Air Freight Forwarding',
                desc: 'Priority, Standard, and Charter air cargo services connecting major international air hubs within 24 to 72 hours for high-value and perishable cargo.',
              },
              {
                icon: Ship,
                title: 'Ocean & Maritime Freight',
                desc: 'Full Container Load (FCL) and Less than Container Load (LCL) consolidation services across primary global ocean lanes with port-to-port and door delivery.',
              },
              {
                icon: Truck,
                title: 'Overland & Rail Freight',
                desc: 'Dedicated full truckload (FTL) and less-than-truckload (LTL) scheduled network covering cross-border arterial routes with bonded transit customs support.',
              },
            ].map((mode) => (
              <div key={mode.title} className="bg-white border border-gray-200 rounded p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-finish-orange text-white rounded flex items-center justify-center mb-3">
                  <mode.icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-finish-charcoal text-sm mb-2">{mode.title}</h3>
                <p className="text-gray-600 text-xs leading-relaxed">{mode.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Specialized Capabilities */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-4 border-b-2 border-finish-orange pb-2">
            Specialized Industrial Freight Capabilities
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {[
              {
                icon: Gauge,
                title: 'Temperature-Controlled Pharma & Perishables',
                desc: 'Active and passive cold-chain systems maintaining strict thermal thresholds (+2°C to +8°C / -20°C) with continuous IoT telemetry data logging.',
              },
              {
                icon: ShieldCheck,
                title: 'Dangerous Goods & Hazardous Cargo (DGR)',
                desc: 'Certified IATA & IMO dangerous goods handling, compliant hazard labeling, regulatory documentation, and safety escorting.',
              },
              {
                icon: Globe2,
                title: 'Customs Brokerage & Bonded Warehousing',
                desc: 'In-house licensed customs brokers managing automated duty clearances, transit declarations (T1/T2), and temporary bonded storage.',
              },
              {
                icon: Boxes,
                title: 'Project Cargo & Out-of-Gauge (OOG)',
                desc: 'Heavy-lift engineering and route survey operations for oversized machinery, industrial turbines, and construction apparatus.',
              },
            ].map((cap) => (
              <div key={cap.title} className="bg-white border border-gray-200 rounded p-5 shadow-sm flex gap-4">
                <div className="w-9 h-9 bg-orange-100 rounded flex items-center justify-center flex-shrink-0">
                  <cap.icon className="w-4 h-4 text-finish-orange" />
                </div>
                <div>
                  <h3 className="font-bold text-finish-charcoal text-sm mb-1">{cap.title}</h3>
                  <p className="text-gray-600 text-xs leading-relaxed">{cap.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance */}
        <section className="bg-white border border-gray-200 rounded p-6 shadow-sm">
          <h3 className="text-base font-black text-finish-charcoal mb-4">Freight Compliance &amp; Bill of Lading Standards</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { title: 'Air Waybill (AWB) Tracking', desc: 'Real-time master and house air waybill tracking directly integrated into Finish Logistics monitoring.' },
              { title: 'IMO Maritime Declarations', desc: 'Complete marine cargo documentation and container security seals certified before vessel departure.' },
              { title: 'Transit Cargo Insurance', desc: 'Comprehensive all-risk freight insurance coverage covering maritime and air freight up to full invoice value.' },
              { title: 'Carbon Neutral Insetting', desc: 'Sustainable Aviation Fuel (SAF) and low-emission maritime container allocation available upon request.' },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-finish-charcoal text-xs">{item.title}</h4>
                  <p className="text-[11px] text-gray-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border border-slate-700 rounded p-7 text-center bg-finish-charcoal text-white">
          <h3 className="font-black text-white text-lg mb-2">Request a Commercial Freight Quote</h3>
          <p className="text-gray-300 text-sm mb-5 max-w-lg mx-auto">
            Contact our dedicated freight forwarding specialists for air cargo charters, ocean container allocations, or project cargo logistics.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/tracking" className="bg-finish-orange text-white font-bold text-xs px-6 py-3 rounded hover:bg-finish-orange-dark inline-flex items-center gap-2 transition-colors">
              Track Freight Shipment <ArrowRight className="w-4 h-4" />
            </Link>
            <a href={`mailto:${siteConfig.supportEmail}`} className="border border-slate-500 text-white font-bold text-xs px-6 py-3 rounded hover:bg-slate-800 transition-colors">
              Contact Freight Desk
            </a>
          </div>
        </section>
      </div>
    </>
  )
}
