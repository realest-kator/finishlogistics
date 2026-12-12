import { Metadata } from 'next'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { Globe, Handshake, Truck, Plane } from 'lucide-react'
import { siteConfig } from '@/config/site'
import Reveal from '@/components/ui/Reveal'
import { StaggerReveal, StaggerItem } from '@/components/ui/StaggerReveal'

export const metadata: Metadata = {
  title: 'Global Partners | Finish Logistics',
  description: 'Finish Logistics global airline, freight, and customs partners worldwide.',
}

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <PublicHeader />

      <main className="flex-1 max-w-5xl mx-auto px-4 py-16 sm:px-6 lg:px-8 w-full">

        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-zinc-900 tracking-tight mb-3">
            Global commercial partners
          </h1>
          <p className="text-zinc-500 max-w-xl text-sm sm:text-base leading-relaxed">
            {siteConfig.name} operates through a trusted network of international airline carriers, freight forwarders, and customs clearance agents.
          </p>
        </div>

        <StaggerReveal className="divide-y divide-[var(--fl-border)]">
          {[
            {
              icon: Plane,
              title: 'Airline cargo partners',
              desc: 'We maintain commercial cargo agreements with major international carriers ensuring priority freight uplift and reliable transit schedules.',
            },
            {
              icon: Truck,
              title: 'Ground & last-mile partners',
              desc: 'Our last-mile delivery network covers door-to-door delivery across Europe and North America via trusted regional courier partners.',
            },
            {
              icon: Handshake,
              title: 'Customs & clearance agents',
              desc: 'Licensed customs brokerage agents in destination countries ensure compliant and expedited clearance for all consignment types.',
            },
          ].map((item) => (
            <StaggerItem key={item.title}>
              <div className="flex gap-5 py-6">
                <item.icon className="w-5 h-5 text-[var(--fl-orange)] flex-shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-semibold text-zinc-900 text-sm mb-1">{item.title}</h2>
                  <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerReveal>

        <Reveal className="mt-14 border-t border-[var(--fl-border)] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-zinc-900 mb-1">Partner with {siteConfig.name}</h2>
            <p className="text-zinc-500 text-sm max-w-md">
              Are you an airline, freight company, or last-mile delivery provider? Contact our commercial partnerships team.
            </p>
          </div>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm rounded transition-colors"
          >
            <Globe className="w-4 h-4" />
            Contact partnerships
          </a>
        </Reveal>

      </main>

      <PublicFooter />
    </div>
  )
}
