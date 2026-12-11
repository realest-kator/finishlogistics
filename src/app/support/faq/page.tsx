'use client'

import { useState } from 'react'
import Link from 'next/link'
import { FileText, Clock, ChevronDown, ChevronUp } from 'lucide-react'
import { siteConfig } from '@/config/site'

const FAQS = [
  {
    category: 'Tracking & Delivery',
    items: [
      { q: 'How do I track my Finish Logistics shipment?', a: 'Enter your tracking number in the search bar on our homepage or tracking page. Your tracking number is included in your booking confirmation email and airway bill. You can view full milestone logs, location scans, and estimated delivery dates.' },
      { q: 'What does my tracking number look like?', a: 'Finish Logistics tracking numbers typically follow formats like FNS-928472910 or alphanumeric identifiers. Data appears in our live system as soon as the shipment is registered.' },
      { q: 'My shipment status has not updated in 2 days. What should I do?', a: 'During long-haul international flights or customs sorting, scans occur when cargo touches the destination gateway. If no scan appears for more than 4 business days, please contact our support desk.' },
      { q: 'What happens if I am unavailable for delivery?', a: 'Our regional delivery couriers attempt delivery and notify recipients. You can request a delivery reschedule or arrange pickup at a local service center.' },
      { q: 'Can I update my delivery address in transit?', a: 'Address corrections can be submitted through our customer support team prior to final courier dispatch.' },
    ]
  },
  {
    category: 'Shipping & Pricing',
    items: [
      { q: 'How are Finish Logistics shipping rates calculated?', a: 'Rates are determined using standard dimensional weight or actual weight (whichever is greater), origin/destination country tier, and selected transit speed.' },
      { q: 'What is volumetric weight and how does it affect cost?', a: 'Volumetric weight is computed as (L × W × H in cm) / 5000. If the package is lightweight but bulky, volumetric weight is applied.' },
      { q: 'What happens if actual weight differs from booking weight?', a: 'Upon hub intake, precision certified scales record the exact weight. If an adjustment is required, an automated price adjustment invoice is generated for clearance.' },
    ]
  },
  {
    category: 'Customs & International Freight',
    items: [
      { q: 'Why is my shipment held in customs clearance?', a: 'Customs authorities inspect cross-border shipments to verify tariff codes and assess applicable duties. Finish Logistics brokerage agents submit electronic pre-declarations to minimize dwell times.' },
      { q: 'Who is responsible for customs duties and import VAT?', a: 'Depending on the shipment agreement, destination duties are assessed by local border authorities and collected prior to final release.' },
      { q: 'What documents are required for international transport?', a: 'Standard air shipments require a commercial invoice, Finish Logistics airway bill (AWB), and verified packing list.' },
    ]
  },
  {
    category: 'Claims & Protection',
    items: [
      { q: 'What if my package arrives damaged?', a: 'Retain all original outer packaging and item contents, photograph the condition, and submit a claims request through our Claims portal within 14 days of receipt.' },
      { q: 'How long does claim processing take?', a: 'Standard claims investigations are completed within 10 to 14 business days, with resolution notices transmitted by email.' },
    ]
  },
]

export default function FAQPage() {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

  const toggle = (key: string) => {
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">Frequently Asked Questions</h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Answers to common questions about {siteConfig.name} shipment tracking, weight verification, customs brokerage, and claims.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        {FAQS.map((section) => (
          <section key={section.category}>
            <h2 className="text-lg font-semibold text-finish-charcoal mb-4">
              {section.category}
            </h2>
            <div className="space-y-2">
              {section.items.map((item, i) => {
                const key = `${section.category}-${i}`
                const isOpen = !!openItems[key]
                return (
                  <div key={key} className="border-b border-[var(--fl-border)] last:border-0">
                    <button
                      onClick={() => toggle(key)}
                      className="w-full text-left px-5 py-4 flex items-start justify-between gap-3 hover:bg-gray-50 transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="font-semibold text-finish-charcoal text-sm leading-snug">{item.q}</span>
                      {isOpen
                        ? <ChevronUp className="w-4 h-4 text-finish-orange flex-shrink-0 mt-0.5" />
                        : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                      }
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 border-t border-gray-100">
                        <p className="text-gray-600 text-sm leading-relaxed pt-3">{item.a}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        {/* Still need help */}
        <section className="border border-[var(--fl-border)] rounded p-6 flex flex-col sm:flex-row gap-5 items-start">
          <div>
            <h3 className="font-semibold text-finish-charcoal text-base mb-1">Still have questions?</h3>
            <p className="text-slate-500 text-sm mb-4">
              Our customer support team is on standby to assist with shipment bookings and inquiries.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/support/claims" className="inline-flex items-center bg-[var(--fl-orange)] text-white font-semibold text-xs px-4 py-2.5 rounded hover:bg-[var(--fl-orange-dark)] transition-colors">
                File a claim
              </Link>
              <Link href="/support/track-and-trace" className="inline-flex items-center border border-[var(--fl-border)] text-finish-charcoal font-semibold text-xs px-4 py-2.5 rounded hover:border-[var(--fl-orange)] transition-colors">
                Tracking help
              </Link>
              <Link href="/tracking" className="inline-flex items-center border border-[var(--fl-border)] text-finish-charcoal font-semibold text-xs px-4 py-2.5 rounded hover:border-[var(--fl-orange)] transition-colors">
                Track shipment
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  )
}
