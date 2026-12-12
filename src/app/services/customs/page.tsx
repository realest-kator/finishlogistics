import type { Metadata } from 'next'
import { Shield, FileText, Globe } from 'lucide-react'
import { siteConfig } from '@/config/site'

export const metadata: Metadata = {
  title: 'International Customs & Clearance | Finish Logistics',
  description: 'Finish Logistics handles international customs brokerage, HS tariff classification, duties management, and port pre-clearance worldwide.',
}

export default function CustomsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4 max-w-3xl leading-tight">
            Seamless International Customs &amp; Regulatory Clearance
          </h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            Every cross-border consignment requires regulatory compliance. {siteConfig.name} manages export/import declarations, customs tariff classifications, and duty pre-clearance to ensure consignments arrive without delays.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-14">

        {/* How clearance works */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-8">How {siteConfig.name} clears your consignment</h2>
          <div className="divide-y divide-[var(--fl-border)]">
            {[
              { step: '01', title: 'Pre-shipment review', desc: 'Before air cargo dispatch, our customs specialists verify commercial invoice line items, declared values, and Harmonized System (HS) tariff codes.' },
              { step: '02', title: 'Export declaration', desc: 'Electronic export filings are logged with origin authorities, establishing authenticated chain-of-custody and security screening approval.' },
              { step: '03', title: 'Import assessment', desc: 'On arrival at destination gateways, pre-cleared documentation is transmitted to local customs for automated clearance verification.' },
              { step: '04', title: 'Release & last mile', desc: 'Upon regulatory release, packages transition directly to regional sorting bays and courier vans for destination delivery.' },
            ].map(step => (
              <div key={step.step} className="flex gap-6 py-6">
                <span className="text-[var(--fl-orange)] font-mono font-bold text-sm flex-shrink-0 w-8">{step.step}</span>
                <div>
                  <h3 className="font-semibold text-finish-charcoal text-sm mb-1">{step.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Duty by country */}
        <section>
          <h2 className="text-xl font-semibold text-finish-charcoal mb-6">Import duties &amp; taxes by destination</h2>
          <div className="border border-[var(--fl-border)] rounded overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-finish-charcoal text-white">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold">Destination</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold">De minimis threshold</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold">Typical duty / VAT rate</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold">Who pays</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--fl-border)]">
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
                  <tr key={row.country} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3 text-xs font-semibold text-finish-charcoal">{row.country}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{row.threshold}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{row.rate}</td>
                    <td className="px-5 py-3 text-xs text-slate-500">{row.payer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3 italic">Indicative regulatory rates. {siteConfig.companyName} files declarations in accordance with destination statutory schedules.</p>
        </section>

        {/* Documents */}
        <section className="border-t border-[var(--fl-border)] pt-10">
          <h2 className="text-xl font-semibold text-finish-charcoal mb-6">Documents included with every consignment</h2>
          <div className="grid sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-sm text-finish-charcoal mb-3">Included by default</h3>
              <ul className="space-y-2 text-sm text-slate-500">
                {[
                  'Commercial invoice listing items, quantities, declared value, and HS code',
                  'Finish Logistics Airway Bill (AWB) — your unique shipment identifier',
                  'Country of origin declaration and shipper compliance certificate',
                  'Packing list with verified piece and weight metrics',
                ].map(doc => (
                  <li key={doc} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--fl-orange)] flex-shrink-0 mt-2" />
                    {doc}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-sm text-finish-charcoal mb-3">Special documentation (when applicable)</h3>
              <ul className="space-y-2 text-sm text-slate-500">
                {[
                  'Certificate of Origin for preferential tariff reduction',
                  'Health & sanitary certificates for regulated goods',
                  'MSDS / Safety Data Sheet for restricted items',
                  'Destination import permit verification',
                ].map(doc => (
                  <li key={doc} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-300 flex-shrink-0 mt-2" />
                    {doc}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-[var(--fl-border)] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h3 className="font-semibold text-finish-charcoal text-base mb-1">Need customs clearance assistance?</h3>
            <p className="text-slate-500 text-sm">Our brokerage operations team provides immediate guidance on duties, airway bills, and customs documentation.</p>
          </div>
          <a
            href={`mailto:${siteConfig.supportEmail}`}
            className="flex-shrink-0 inline-flex items-center gap-2 bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold text-sm px-5 py-2.5 rounded transition-colors"
          >
            Contact customs brokerage
          </a>
        </section>

      </div>
    </>
  )
}
