import type { Metadata } from 'next'
import Link from 'next/link'
import { Shield, FileText, Globe, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'International Customs & Clearance | Finish Logistics',
  description: 'Finish Logistics handles international customs brokerage, HS tariff classification, duties management, and port pre-clearance worldwide.',
}

export default function CustomsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b-2 border-finish-orange">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center flex-shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">Customs & Clearance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-4 max-w-3xl leading-tight">
            Seamless International Customs & Regulatory Clearance
          </h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            Every cross-border consignment requires regulatory compliance. {siteConfig.name} manages export/import declarations, customs tariff classifications, and duty pre-clearance to ensure consignments arrive without delays.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-14">

        {/* How clearance works */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-6 border-b-2 border-finish-orange pb-2">How Finish Logistics Clears Your Consignment</h2>
          <div className="grid sm:grid-cols-4 gap-4">
            {[
              {
                step: '1',
                title: 'Pre-Shipment Review',
                desc: 'Before air cargo dispatch, our customs specialists verify commercial invoice line items, declared values, and Harmonized System (HS) tariff codes.',
              },
              {
                step: '2',
                title: 'Export Declaration',
                desc: 'Electronic export filings are logged with origin authorities, establishing authenticated chain-of-custody and security screening approval.',
              },
              {
                step: '3',
                title: 'Import Assessment',
                desc: 'On arrival at destination gateways, pre-cleared documentation is transmitted to local customs for automated clearance verification.',
              },
              {
                step: '4',
                title: 'Release & Last Mile',
                desc: 'Upon regulatory release, packages transition directly to regional sorting bays and courier vans for destination delivery.',
              },
            ].map(step => (
              <div key={step.step} className="bg-white border border-gray-200 rounded p-5 shadow-sm">
                <div className="w-8 h-8 bg-finish-orange text-white font-black text-sm rounded-full flex items-center justify-center mb-3 flex-shrink-0">{step.step}</div>
                <h3 className="font-bold text-finish-charcoal text-sm mb-2">{step.title}</h3>
                <p className="text-gray-600 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Duty by country */}
        <section>
          <h2 className="text-xl font-black text-finish-charcoal mb-5 border-b-2 border-finish-orange pb-2">Import Duties & Taxes by Destination</h2>
          <div className="bg-white border border-gray-200 rounded shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-finish-charcoal text-white">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-bold">Destination</th>
                  <th className="text-left px-5 py-3 text-xs font-bold">De Minimis Threshold</th>
                  <th className="text-left px-5 py-3 text-xs font-bold">Typical Duty / VAT Rate</th>
                  <th className="text-left px-5 py-3 text-xs font-bold">Who Pays</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  { country: '🇺🇸 United States', threshold: 'USD 800', rate: '0–6.5% duty + no federal VAT', payer: 'Recipient (DDU)' },
                  { country: '🇨🇦 Canada', threshold: 'CAD 20', rate: '~20% combined (duty + HST/GST)', payer: 'Recipient (DDU)' },
                  { country: '🇬🇧 United Kingdom', threshold: 'GBP 135', rate: '0% duty, 20% VAT', payer: 'Collected at checkout' },
                  { country: '🇩🇪 Germany / EU', threshold: 'EUR 150', rate: '0–3% duty, 19–25% local VAT', payer: 'Recipient on arrival' },
                  { country: '🇦🇪 UAE', threshold: 'AED 1,000', rate: '5% duty + 5% VAT', payer: 'Recipient (DDU)' },
                  { country: '🇳🇬 Nigeria', threshold: 'NGN 10,000', rate: '5–20% CET + 7.5% VAT', payer: 'Recipient on arrival' },
                  { country: '🇸🇬 Singapore', threshold: 'SGD 400', rate: '9% GST (above threshold)', payer: 'Recipient on arrival' },
                  { country: '🇦🇺 Australia', threshold: 'AUD 1,000', rate: '0–5% duty, 10% GST', payer: 'Recipient (DDU)' },
                ].map(row => (
                  <tr key={row.country} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-3.5 text-xs font-bold text-finish-charcoal">{row.country}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{row.threshold}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{row.rate}</td>
                    <td className="px-5 py-3.5 text-xs text-gray-600">{row.payer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-3 italic">* Indicative regulatory rates. {siteConfig.companyName} files declarations in accordance with destination statutory schedules.</p>
        </section>

        {/* Documents */}
        <section className="bg-white border border-gray-200 rounded p-6 shadow-sm">
          <h2 className="text-lg font-black text-finish-charcoal mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-finish-orange" /> Documents Included With Every Consignment
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <h3 className="font-bold text-sm text-finish-charcoal mb-2">Included by Default</h3>
              <ul className="space-y-1.5 text-xs text-gray-600">
                {[
                  'Commercial invoice listing items, quantities, declared value, and HS code',
                  'Finish Logistics Airway Bill (AWB) — your unique shipment identifier',
                  'Country of origin declaration and shipper compliance certificate',
                  'Packing list with verified piece and weight metrics',
                ].map(doc => (
                  <li key={doc} className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-finish-orange rounded-full flex-shrink-0 mt-1.5" />{doc}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-sm text-finish-charcoal mb-2">Special Documentation (When Applicable)</h3>
              <ul className="space-y-1.5 text-xs text-gray-600">
                {[
                  'Certificate of Origin for preferential tariff reduction',
                  'Health & sanitary certificates for regulated goods',
                  'MSDS / Safety Data Sheet for restricted items',
                  'Destination import permit verification',
                ].map(doc => (
                  <li key={doc} className="flex items-start gap-2"><span className="w-1.5 h-1.5 bg-gray-400 rounded-full flex-shrink-0 mt-1.5" />{doc}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Support CTA */}
        <section className="bg-finish-charcoal rounded p-7 text-white text-center border border-slate-700">
          <Globe className="w-8 h-8 mx-auto mb-3 text-finish-orange" />
          <h3 className="font-black text-lg mb-2">Need Customs Clearance Assistance?</h3>
          <p className="text-gray-300 text-sm mb-5 max-w-lg mx-auto">
            Our brokerage operations team provides immediate guidance on duties, airway bills, and customs documentation.
          </p>
          <a href={`mailto:${siteConfig.supportEmail}`} className="inline-block bg-finish-orange text-white font-bold px-7 py-3 rounded hover:bg-finish-orange-dark transition-colors text-sm">
            Contact Customs Brokerage
          </a>
        </section>

      </div>
    </>
  )
}
