import type { Metadata } from 'next'
import Link from 'next/link'
import { MapPin, Clock, Phone, Globe, ChevronRight } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'Hub Locations & Facilities | Finish Logistics',
  description: 'Find Finish Logistics international gateway facilities, regional sorting hubs, and service offices.',
}

const LOCATIONS = [
  {
    region: 'North America',
    color: 'border-finish-orange',
    offices: [
      { city: 'New York Gateway, USA', address: '181 South Franklin Avenue, Valley Stream, NY 11581', phone: '+1 800 555 0199', hours: 'Mon-Fri 08:00-18:00' },
      { city: 'Los Angeles Air Hub, USA', address: '5505 W. Imperial Highway, Los Angeles, CA 90045', phone: '+1 800 555 0199', hours: 'Mon-Fri 08:00-18:00' },
      { city: 'Toronto Logistics Center, Canada', address: '6985 Financial Drive, Mississauga, ON L5N 0A1', phone: '+1 905 555 0142', hours: 'Mon-Fri 08:30-17:30' },
    ]
  },
  {
    region: 'Europe & UK',
    color: 'border-finish-orange',
    offices: [
      { city: 'London Heathrow Gateway, UK', address: 'Heathrow International Trading Estate, Hounslow TW6 2JD', phone: '+44 20 7946 0921', hours: 'Mon-Fri 08:00-18:00' },
      { city: 'Frankfurt Central Hub, Germany', address: 'CargoCity Süd, Geb. 555, 60549 Frankfurt am Main', phone: '+49 69 1234 5678', hours: 'Mon-Fri 07:30-18:30' },
      { city: 'Amsterdam Schiphol Gateway, Netherlands', address: 'Anchorageweg 30, 1118 LD Schiphol', phone: '+31 20 555 0190', hours: 'Mon-Fri 08:00-17:30' },
    ]
  },
  {
    region: 'Asia Pacific & Middle East',
    color: 'border-finish-orange',
    offices: [
      { city: 'Singapore Changi Airfreight, Singapore', address: '20 Kallang Avenue, Aperia, Singapore 339411', phone: '+65 6555 0122', hours: 'Mon-Fri 08:30-17:30' },
      { city: 'Dubai DWC Hub, UAE', address: 'Plot 598-899, Dubai South Logistics City', phone: '+971 4 555 0188', hours: 'Sun-Thu 08:00-17:00' },
      { city: 'Tokyo Narita Facility, Japan', address: '1-1 Sanrizuka, Narita, Chiba 282-0011', phone: '+81 3 5555 0144', hours: 'Mon-Fri 09:00-17:00' },
    ]
  },
]

export default function LocationsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-12 border-b-2 border-finish-orange">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center">
              <MapPin className="w-5 h-5 text-white" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">Support Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">International Hub Locations</h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            {siteConfig.name} operates bonded gateway facilities, intake stations, and customs brokerage depots across key international trade lanes.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">

        {/* Find nearest CTA */}
        <div className="bg-finish-charcoal border border-slate-700 rounded p-5 mb-10 flex flex-col sm:flex-row items-start sm:items-center gap-4 text-white">
          <Globe className="w-8 h-8 text-finish-orange flex-shrink-0" />
          <div className="flex-1">
            <p className="font-bold text-white text-sm">Need Package/Shipment drop-off or customs consultation?</p>
            <p className="text-gray-300 text-xs mt-1">Our customer operations desk can arrange pickup or provide delivery manifests for all regional intake facilities.</p>
          </div>
          <Link
            href="/services/quote"
            className="flex-shrink-0 bg-finish-orange text-white font-bold text-xs px-4 py-2.5 rounded hover:bg-finish-orange-dark transition-colors flex items-center gap-1"
          >
            Get Instant Quote <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Regions */}
        <div className="space-y-10">
          {LOCATIONS.map(region => (
            <section key={region.region}>
              <h2 className={`text-lg font-black text-finish-charcoal mb-4 border-l-4 pl-3 ${region.color}`}>{region.region}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {region.offices.map(office => (
                  <div key={office.city} className="bg-white border border-gray-200 rounded p-5 shadow-sm">
                    <h3 className="font-bold text-finish-charcoal text-sm mb-3">{office.city}</h3>
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-finish-orange flex-shrink-0 mt-0.5" />
                        <span>{office.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-finish-orange flex-shrink-0" />
                        <span>{office.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-finish-orange flex-shrink-0" />
                        <span>{office.hours}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Bottom note */}
        <div className="mt-12 bg-gray-100 border border-gray-200 rounded p-5">
          <p className="text-xs text-gray-500 leading-relaxed">
            Facility operating hours are subject to airport cargo customs regulations and flight schedules. For urgent airway bill adjustments or bonded cargo holds, contact your dedicated account representative or reach {siteConfig.supportEmail}.
          </p>
        </div>

      </div>
    </>
  )
}
