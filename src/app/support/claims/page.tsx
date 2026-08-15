'use client'

import Link from 'next/link'
import { FileText, AlertCircle, Clock, CheckCircle, Shield } from 'lucide-react'

export default function ClaimsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-finish-charcoal text-white py-12 border-b-2 border-finish-orange">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-finish-orange rounded flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span className="text-finish-orange text-xs font-bold uppercase tracking-widest">Support Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">File a Claims Request</h1>
          <p className="text-gray-300 text-base max-w-2xl leading-relaxed">
            If your Finish Logistics shipment arrived damaged, is missing contents, or has been lost in transit, you may be entitled to compensation. Complete the form below and our claims team will investigate within 10 to 14 business days.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">

          {/* Info sidebar */}
          <div className="lg:col-span-1 space-y-5">
            <div className="bg-white border border-gray-200 rounded p-5 shadow-sm">
              <h3 className="font-black text-finish-charcoal text-sm mb-3 flex items-center gap-2">
                <Shield className="w-4 h-4 text-finish-orange" /> What Can Be Claimed
              </h3>
              <ul className="space-y-2 text-xs text-gray-600">
                {['Physical damage to shipment contents', 'Loss of entire shipment', 'Missing items from a delivered package', 'Significant delay causing verifiable loss', 'Damage to packaging with intact contents'].map(item => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded p-5">
              <h3 className="font-black text-finish-charcoal text-sm mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-finish-orange" /> Filing Deadlines
              </h3>
              <ul className="space-y-2 text-xs text-gray-700">
                <li><span className="font-bold">Damage:</span> Within 14 days of delivery</li>
                <li><span className="font-bold">Loss:</span> Within 30 days of expected delivery date</li>
                <li><span className="font-bold">Delay:</span> Within 21 days of actual delivery</li>
              </ul>
            </div>

            <div className="bg-orange-50 border border-orange-200 rounded p-5">
              <h3 className="font-black text-finish-charcoal text-sm mb-2 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-finish-orange" /> Before You Submit
              </h3>
              <ul className="space-y-1.5 text-xs text-gray-700">
                <li>Retain all original packaging</li>
                <li>Take photographs of damage</li>
                <li>Keep the original invoice for goods</li>
                <li>Do not dispose of any items</li>
              </ul>
            </div>

            <div className="bg-white border border-gray-200 rounded p-5 shadow-sm">
              <h3 className="font-black text-finish-charcoal text-sm mb-2">Processing Timeline</h3>
              <div className="space-y-3">
                {[
                  { label: 'Submission confirmed', time: 'Immediately' },
                  { label: 'Initial review', time: '1-3 business days' },
                  { label: 'Investigation', time: '5-10 business days' },
                  { label: 'Resolution issued', time: '10-14 business days' },
                  { label: 'Payment (if approved)', time: '+5 business days' },
                ].map((step, i) => (
                  <div key={step.label} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-finish-orange text-white text-xs font-black flex items-center justify-center flex-shrink-0">{i + 1}</div>
                    <div>
                      <p className="text-xs font-semibold text-finish-charcoal">{step.label}</p>
                      <p className="text-xs text-gray-500">{step.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Claim Form */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded shadow-sm overflow-hidden">
              <div className="bg-finish-charcoal px-6 py-4 border-b-2 border-finish-orange">
                <h2 className="text-white font-black text-base">Claims Submission Form</h2>
                <p className="text-gray-300 text-xs mt-0.5">All fields marked with * are required</p>
              </div>
              <form className="p-6 space-y-5" onSubmit={e => e.preventDefault()}>

                {/* Shipment Info */}
                <fieldset>
                  <legend className="text-xs font-black text-finish-charcoal uppercase tracking-wider mb-3 border-b border-gray-100 pb-1 w-full">Shipment Details</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Tracking Number <span className="text-finish-orange">*</span></label>
                      <input type="text" placeholder="e.g. FNS1234567890" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm font-mono focus:outline-none focus:border-finish-orange focus:ring-2 focus:ring-finish-orange/20 uppercase" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Claim Type <span className="text-finish-orange">*</span></label>
                      <select className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange">
                        <option value="">Select claim type</option>
                        <option>Shipment Lost</option>
                        <option>Contents Damaged</option>
                        <option>Missing Contents</option>
                        <option>Delay Compensation</option>
                        <option>Packaging Damaged Only</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Date of Shipment <span className="text-finish-orange">*</span></label>
                      <input type="date" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Date Issue Discovered <span className="text-finish-orange">*</span></label>
                      <input type="date" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Declared Value at Shipment (USD) <span className="text-finish-orange">*</span></label>
                      <input type="number" placeholder="0.00" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Claim Amount Requested (USD) <span className="text-finish-orange">*</span></label>
                      <input type="number" placeholder="0.00" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                  </div>
                </fieldset>

                {/* Claimant Info */}
                <fieldset>
                  <legend className="text-xs font-black text-finish-charcoal uppercase tracking-wider mb-3 border-b border-gray-100 pb-1 w-full">Claimant Information</legend>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Full Name <span className="text-finish-orange">*</span></label>
                      <input type="text" placeholder="Your full name" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Email Address <span className="text-finish-orange">*</span></label>
                      <input type="email" placeholder="your@email.com" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                      <input type="tel" placeholder="+1 555 000 0000" className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Your Role <span className="text-finish-orange">*</span></label>
                      <select className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange">
                        <option value="">Select role</option>
                        <option>Sender</option>
                        <option>Recipient</option>
                        <option>Third-party Agent</option>
                      </select>
                    </div>
                  </div>
                </fieldset>

                {/* Description */}
                <fieldset>
                  <legend className="text-xs font-black text-finish-charcoal uppercase tracking-wider mb-3 border-b border-gray-100 pb-1 w-full">Incident Description</legend>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Describe what happened <span className="text-finish-orange">*</span></label>
                      <textarea rows={4} placeholder="Provide a clear description of the damage, loss, or issue. Include when you discovered the problem and the condition of the packaging." className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange resize-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Contents Description <span className="text-finish-orange">*</span></label>
                      <textarea rows={3} placeholder="List all items in the shipment, including quantities and individual values where relevant." className="w-full border border-gray-300 rounded px-3 py-2.5 text-sm focus:outline-none focus:border-finish-orange resize-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">Upload Supporting Documents</label>
                      <div className="border-2 border-dashed border-gray-300 rounded p-6 text-center cursor-pointer hover:border-finish-orange transition-colors">
                        <p className="text-xs text-gray-500 mb-1">Drag files here or click to upload</p>
                        <p className="text-xs text-gray-400">Accepts: JPG, PNG, PDF (max 10MB each) - Photographs of damage, commercial invoice, packing list</p>
                        <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="hidden" />
                      </div>
                    </div>
                  </div>
                </fieldset>

                {/* Consent */}
                <div className="flex items-start gap-3 p-4 bg-gray-50 border border-gray-200 rounded">
                  <input type="checkbox" id="consent" className="mt-0.5 flex-shrink-0 accent-finish-orange" required />
                  <label htmlFor="consent" className="text-xs text-gray-600 leading-relaxed">
                    I confirm that the information provided is accurate and complete to the best of my knowledge. I understand that submitting a fraudulent claim may result in legal action. I agree to Finish Logistics&apos;s <a href="#" className="text-finish-orange underline">Terms and Conditions</a> and <a href="#" className="text-finish-orange underline">Privacy Policy</a>.
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full bg-finish-orange hover:bg-finish-orange-dark text-white font-bold py-3.5 rounded transition-colors text-sm tracking-wide shadow-sm"
                >
                  Submit Claim Request
                </button>

                <p className="text-xs text-gray-400 text-center">
                  After submission you will receive a claim reference number by email within 30 minutes. Keep this number for all future correspondence.
                </p>
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
