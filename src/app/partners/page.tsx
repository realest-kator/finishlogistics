import { Metadata } from 'next'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { Globe, Handshake, Truck, Plane } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Global Partners | Finish Logistics',
  description: 'Finish Logistics global airline, freight, and customs partners worldwide.',
}

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8 w-full">
        <div className="mb-10 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-finish-orange/10 rounded-xl mb-4">
            <Globe className="w-7 h-7 text-finish-orange" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-zinc-900 tracking-tight mb-3">
            Global Commercial Partners
          </h1>
          <p className="text-zinc-500 max-w-xl mx-auto text-sm sm:text-base">
            Finish Logistics operates through a trusted network of international airline carriers, freight forwarders, and customs clearance agents across 220+ countries.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: Plane,
              title: 'Airline Cargo Partners',
              desc: 'We maintain commercial cargo agreements with major international carriers ensuring priority freight uplift and reliable transit schedules.',
            },
            {
              icon: Truck,
              title: 'Ground & Last-Mile Partners',
              desc: 'Our last-mile delivery network covers door-to-door delivery across Europe, North America, Asia, and Africa via trusted regional partners.',
            },
            {
              icon: Handshake,
              title: 'Customs & Clearance Agents',
              desc: 'Licensed customs brokerage agents in destination countries ensure compliant and expedited clearance for all consignment types.',
            },
          ].map((item, i) => (
            <div
              key={i}
              className="bg-white border border-zinc-200 rounded-xl p-6 shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="w-10 h-10 bg-finish-orange/10 rounded-lg flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5 text-finish-orange" />
              </div>
              <h2 className="font-bold text-zinc-900 text-sm mb-2">{item.title}</h2>
              <p className="text-xs text-zinc-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-zinc-900 text-white rounded-2xl p-8 text-center">
          <h2 className="text-xl font-black mb-2">Partner With Finish Logistics</h2>
          <p className="text-zinc-400 text-sm max-w-md mx-auto mb-5">
            Are you an airline, freight company, or last-mile delivery provider? Contact our commercial partnerships team.
          </p>
          <a
            href="mailto:partnerships@finishlogistics.com"
            className="inline-flex items-center gap-2 px-6 py-3 bg-finish-orange hover:bg-orange-600 text-white font-bold text-sm rounded-xl transition-colors"
          >
            <Globe className="w-4 h-4" />
            Contact Partnerships Team
          </a>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
