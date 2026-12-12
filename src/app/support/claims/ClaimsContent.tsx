'use client'

import { CheckCircle } from 'lucide-react'

export default function ClaimsContent() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-16 border-b border-slate-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">File a Claims Request</h1>
          <p className="text-slate-300 text-base max-w-2xl leading-relaxed">
            If your shipment arrived damaged, is missing contents, or has been lost in transit, complete the form below and our claims team will investigate within 10–14 business days.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Info sidebar */}
          <div className="lg:col-span-1 space-y-5">
            <div className="border border-[var(--fl-border)] rounded p-5">
              <h3 className="font-semibold text-finish-charcoal text-sm mb-3">What can be claimed</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                {[
                  'Physical damage to shipment contents',
                  'Loss of entire shipment',
                  'Missing items from a delivered package',
                  'Significant delay causing verifiable loss',
                  'Damage to packaging with intact contents',
                ].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-[var(--fl-border)] rounded p-5">
              <h3 className="font-semibold text-finish-charcoal text-sm mb-2">Filing deadlines</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li><span className="font-semibold">Damage:</span> Within 14 days of delivery</li>
                <li><span className="font-semibold">Loss:</span> Within 30 days of expected delivery</li>
                <li><span className="font-semibold">Delay:</span> Within 21 days of actual delivery</li>
              </ul>
            </div>

            <div className="border border-[var(--fl-border)] rounded p-5">
              <h3 className="font-semibold text-finish-charcoal text-sm mb-2">Before you submit</h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                <li>Retain all original packaging</li>
                <li>Take photographs of damage</li>
                <li>Keep the original invoice for goods</li>
                <li>Do not dispose of any items</li>
              </ul>
            </div>

            <div className="border border-[var(--fl-border)] rounded p-5">
              <h3 className="font-semibold text-finish-charcoal text-sm mb-3">Processing timeline</h3>
              <div className="space-y-3">
                {[
                  { label: 'Submission confirmed', time: 'Immediately' },
                  { label: 'Initial review', time: '1–3 business days' },
                  { label: 'Investigation', time: '5–10 business days' },
                  { label: 'Resolution issued', time: '10–14 business days' },
                  { label: 'Payment (if approved)', time: '+5 business days' },
                ].map((step, i) => (
                  <div key={step.label} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-[var(--fl-orange)] text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {i + 1}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-finish-charcoal">{step.label}</p>
                      <p className="text-xs text-slate-500">{step.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Claim Form */}
          <div className="lg:col-span-2">
            <div className="border border-[var(--fl-border)] rounded overflow-hidden">
              <div className="bg-finish-charcoal px-6 py-4 border-b border-slate-700">
                <h2 className="text-white font-semibold text-base">Claims submission form</h2>
                <p className="text-slate-400 text-xs mt-0.5">All fields marked with * are required</p>
              </div>
              <form className="p-6 space-y-5" onSubmit={e => e.preventDefault()}>

                <fieldset>
                  <legend className="text-xs font-semibold text-zinc-700 mb-3 border-b border-[var(--fl-border)] pb-1 w-full">
                    Shipment details
                  </legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Tracking number <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="FL-XXXX-XXXXXXXX"
                        className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-[var(--fl-orange)] focus:ring-2 focus:ring-[var(--fl-orange)]/20 uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Claim type <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <select className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]">
                        <option value="">Select claim type</option>
                        <option>Shipment Lost</option>
                        <option>Contents Damaged</option>
                        <option>Missing Contents</option>
                        <option>Delay Compensation</option>
                        <option>Packaging Damaged Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Date of shipment <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="date" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Date issue discovered <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="date" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Declared value (USD) <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="number" placeholder="0.00" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Claim amount (USD) <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="number" placeholder="0.00" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-xs font-semibold text-zinc-700 mb-3 border-b border-[var(--fl-border)] pb-1 w-full">
                    Claimant information
                  </legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Full name <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="text" placeholder="Your full name" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Email address <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <input type="email" placeholder="your@email.com" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Phone number</label>
                      <input type="tel" placeholder="+234 800 000 0000" className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Your role <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <select className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)]">
                        <option value="">Select role</option>
                        <option>Sender</option>
                        <option>Recipient</option>
                        <option>Third-party Agent</option>
                      </select>
                    </div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-xs font-semibold text-zinc-700 mb-3 border-b border-[var(--fl-border)] pb-1 w-full">
                    Incident description
                  </legend>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Describe what happened <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <textarea
                        rows={4}
                        placeholder="Provide a clear description of the damage, loss, or issue. Include when you discovered the problem and the condition of the packaging."
                        className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)] resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Contents description <span className="text-[var(--fl-orange)]">*</span>
                      </label>
                      <textarea
                        rows={3}
                        placeholder="List all items in the shipment, including quantities and individual values where relevant."
                        className="w-full border border-zinc-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-[var(--fl-orange)] resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">
                        Upload supporting documents
                      </label>
                      <div className="border-2 border-dashed border-zinc-300 rounded p-6 text-center cursor-pointer hover:border-[var(--fl-orange)] transition-colors">
                        <p className="text-xs text-zinc-500 mb-1">Drag files here or click to upload</p>
                        <p className="text-xs text-zinc-400">JPG, PNG, PDF — max 10 MB each</p>
                        <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="hidden" />
                      </div>
                    </div>
                  </div>
                </fieldset>

                <div className="flex items-start gap-3 p-4 bg-zinc-50 border border-zinc-200 rounded">
                  <input
                    type="checkbox"
                    id="consent"
                    className="mt-0.5 flex-shrink-0 accent-[var(--fl-orange)]"
                    required
                  />
                  <label htmlFor="consent" className="text-xs text-zinc-600 leading-relaxed">
                    I confirm that the information provided is accurate and complete to the best of my knowledge. I understand that submitting a fraudulent claim may result in legal action.
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[var(--fl-orange)] hover:bg-[var(--fl-orange-dark)] text-white font-semibold py-3 rounded transition-colors text-sm"
                >
                  Submit claim request
                </button>

                <p className="text-xs text-zinc-400 text-center">
                  After submission you will receive a claim reference number by email within 30 minutes.
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
