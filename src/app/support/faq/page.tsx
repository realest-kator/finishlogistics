import type { Metadata } from 'next'
import { siteConfig } from '@/config/site'
import FAQAccordion from './FAQAccordion'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description: `Answers to common questions about ${siteConfig.name} shipment tracking, weight verification, customs brokerage, pricing, and claims.`,
}

export default function FAQPage() {
  return (
    <>
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">Frequently Asked Questions</h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Answers to common questions about {siteConfig.name} shipment tracking, weight verification, customs brokerage, and claims.
          </p>
        </div>
      </section>
      <FAQAccordion />
    </>
  )
}
