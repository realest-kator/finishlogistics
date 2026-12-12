import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, Clock, Globe } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Hub Locations & Facilities | Finish Logistics',
  description: 'Find Finish Logistics international gateway facilities, regional sorting hubs, and service offices.',
}

const LOCATIONS = [
  {
    region: 'West Africa',
    offices: [
      { city: 'Lagos Intake Hub, Nigeria', address: 'Lekki Free Zone, Ibeju-Lekki, Lagos State', hours: 'Mon–Sat 08:00–18:00' },
    ]
  },
  {
    region: 'Europe & UK',
    offices: [
      { city: 'London Gateway, UK', address: 'Heathrow International Trading Estate, Hounslow TW6', hours: 'Mon–Fri 08:00–18:00' },
      { city: 'Frankfurt Central Hub, Germany', address: 'CargoCity Süd, 60549 Frankfurt am Main', hours: 'Mon–Fri 07:30–18:30' },
      { city: 'Amsterdam Gateway, Netherlands', address: 'Anchorageweg 30, 1118 LD Schiphol', hours: 'Mon–Fri 08:00–17:30' },
    ]
  },
  {
    region: 'North America',
    offices: [
      { city: 'New York Gateway, USA', address: 'JFK International Airport Cargo Area, Jamaica, NY 11430', hours: 'Mon–Fri 08:00–18:00' },
      { city: 'Toronto Logistics Center, Canada', address: 'Toronto Pearson International Airport, Cargo Area, Mississauga, ON', hours: 'Mon–Fri 08:30–17:30' },
    ]
  },
]

export default function LocationsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">International Hub Locations</h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            {siteConfig.name} operates bonded gateway facilities, intake stations, and customs brokerage depots across key international trade lanes.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">

        {/* Regions */}
        <div className="space-y-12">
          {LOCATIONS.map(region => (
            <section key={region.region}>
              <h2 className="text-lg font-semibold text-finish-charcoal mb-6 border-b border-[var(--fl-border)] pb-3">
                {region.region}
              </h2>
              <div className="divide-y divide-[var(--fl-border)]">
                {region.offices.map(office => (
                  <div key={office.city} className="py-5 flex flex-col sm:flex-row sm:items-start gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-finish-charcoal text-sm mb-2">{office.city}</h3>
                      <div className="space-y-1.5 text-xs text-slate-500">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[var(--fl-orange)] flex-shrink-0 mt-0.5" />
                          <span>{office.address}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-[var(--fl-orange)] flex-shrink-0" />
                          <span>{office.hours}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Contact note */}
        <div className="mt-12 border-t border-[var(--fl-border)] pt-8">
          <p className="text-sm text-slate-500 leading-relaxed">
            Facility operating hours are subject to airport cargo customs regulations and flight schedules. For urgent airway bill adjustments or bonded cargo holds, contact{' '}
            <a href={`mailto:${siteConfig.supportEmail}`} className="text-[var(--fl-orange)] hover:underline">
              {siteConfig.supportEmail}
            </a>.
          </p>
        </div>

      </div>
    </>
  )
}
