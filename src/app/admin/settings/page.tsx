'use client'

import React, { useState, useEffect } from 'react'
import {
  Settings as SettingsIcon,
  Globe,
  Mail,
  Building,
  Phone,
  MapPin,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Eye,
  Send,
  ExternalLink,
  CreditCard,
  Landmark,
} from 'lucide-react'
import type { SystemSettings } from '@/lib/settings'

const DEFAULT_FALLBACK: SystemSettings = {
  app_url: 'https://finishlogistics.com',
  support_email: 'support@finishlogistics.com',
  sender_email: 'Finish Logistics Updates <updates@finishlogistics.com>',
  company_name: 'Finish Logistics Inc.',
  company_phone: '+1 (800) 555-0199',
  company_address: 'Headquarters & Global Cargo Operations Hub, 100 Logistics Way, Airport Cargo City',
  handling_fee_percentage: 5,
  express_speed_fee_percentage: 15,
  manual_payment_enabled: true,
  bank_name: 'Zenith Bank Plc',
  account_number: '1018492019',
  account_name: 'Finish Logistics Services Ltd',
  payment_instructions: 'Please include your Tracking Number (AWB) in the transfer description or narration. Once transferred, submit your transaction reference or receipt below for instant processing.',
  sort_code: '057150013',
  swift_code: 'ZEIBNGLA',
}

export default function AdminSettingsPage() {
  const [formData, setFormData] = useState<SystemSettings>(DEFAULT_FALLBACK)
  const [initialData, setInitialData] = useState<SystemSettings>(DEFAULT_FALLBACK)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [activeTab, setActiveTab] = useState<'general' | 'preview' | 'test'>('general')
  const [testEmail, setTestEmail] = useState('')
  const [testSending, setTestSending] = useState(false)
  const [testSuccess, setTestSuccess] = useState<string | null>(null)

  // Fetch current settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true)
        const res = await fetch('/api/admin/settings')
        const data = await res.json()
        if (data.success && data.settings) {
          setFormData(data.settings)
          setInitialData(data.settings)
        }
      } catch (err) {
        console.error('Error fetching settings:', err)
        setStatusMessage({
          type: 'error',
          text: 'Failed to load current system settings. Using local runtime defaults.',
        })
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleChange = (field: keyof SystemSettings, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setStatusMessage(null)
    setFieldErrors({})

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const result = await res.json()

      if (!res.ok || !result.success) {
        if (result.errors) {
          setFieldErrors(result.errors)
        }
        setStatusMessage({
          type: 'error',
          text: result.message || result.error || 'Failed to save system settings.',
        })
      } else {
        setFormData(result.settings)
        setInitialData(result.settings)
        setStatusMessage({
          type: 'success',
          text: 'System settings updated and synchronized across all dispatch templates!',
        })
      }
    } catch (err: any) {
      console.error('Error saving settings:', err)
      setStatusMessage({
        type: 'error',
        text: err?.message || 'A network error occurred while updating settings.',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (window.confirm('Reset all fields to standard generic default values?')) {
      setFormData(DEFAULT_FALLBACK)
      setFieldErrors({})
      setStatusMessage({
        type: 'success',
        text: 'Reset to defaults. Remember to click "Save Changes" to persist.',
      })
    }
  }

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!testEmail || !testEmail.includes('@')) {
      alert('Please enter a valid recipient email address for testing.')
      return
    }
    setTestSending(true)
    setTestSuccess(null)

    // Simulate test dispatch
    await new Promise(r => setTimeout(r, 900))
    setTestSending(false)
    setTestSuccess(`Test notification successfully generated for ${testEmail} using active sender [${formData.sender_email}] and support address [${formData.support_email}].`)
  }

  const isDirty = JSON.stringify(formData) !== JSON.stringify(initialData)

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-finish-yellow/20 text-finish-charcoal rounded-lg flex items-center justify-center font-bold">
              <SettingsIcon className="w-5 h-5 text-finish-charcoal" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-finish-charcoal">System Settings & Domain Config</h1>
              <p className="text-xs text-finish-gray">
                Configure dynamic domain URLs, sender identities, support channels, and company metadata across the entire platform.
              </p>
            </div>
          </div>
        </div>

        {/* Action Tabs */}
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg border border-gray-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`px-3 py-1.5 rounded transition-all ${
              activeTab === 'general'
                ? 'bg-white text-finish-charcoal shadow-sm'
                : 'text-finish-gray hover:text-finish-charcoal'
            }`}
          >
            Configuration Form
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-all ${
              activeTab === 'preview'
                ? 'bg-white text-finish-charcoal shadow-sm'
                : 'text-finish-gray hover:text-finish-charcoal'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Live Preview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('test')}
            className={`px-3 py-1.5 rounded flex items-center gap-1.5 transition-all ${
              activeTab === 'test'
                ? 'bg-white text-finish-charcoal shadow-sm'
                : 'text-finish-gray hover:text-finish-charcoal'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            Test Dispatch
          </button>
        </div>
      </div>

      {/* Status Notification Banner */}
      {statusMessage && (
        <div
          className={`p-4 rounded-lg flex items-start gap-3 border ${
            statusMessage.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1 text-xs">
            <p className="font-bold">{statusMessage.type === 'success' ? 'Success' : 'Error'}</p>
            <p>{statusMessage.text}</p>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-60 hover:opacity-100 font-bold"
          >
            &times;
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-gray-200 rounded-lg p-12 text-center">
          <div className="inline-block w-8 h-8 border-4 border-finish-yellow border-t-finish-red rounded-full animate-spin mb-3"></div>
          <p className="text-xs text-finish-gray">Loading system settings...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: GENERAL CONFIG FORM */}
          {activeTab === 'general' && (
            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Application & URL Settings */}
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                    <Globe className="w-4 h-4 text-finish-red" />
                    <h3 className="font-bold text-sm text-finish-charcoal">Domain & Web Routing</h3>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-finish-charcoal mb-1">
                      Primary Application URL (APP_URL) <span className="text-finish-red">*</span>
                    </label>
                    <input
                      type="url"
                      value={formData.app_url}
                      onChange={e => handleChange('app_url', e.target.value)}
                      placeholder="https://finishlogistics.com"
                      className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                        fieldErrors.app_url
                          ? 'border-red-500 bg-red-50 focus:border-red-600'
                          : 'border-gray-300 focus:border-finish-red'
                      }`}
                      required
                    />
                    {fieldErrors.app_url ? (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.app_url}</p>
                    ) : (
                      <p className="text-[11px] text-finish-gray mt-1">
                        Used for customer tracking links, clearing documents, and invoice deep-links.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-finish-charcoal mb-1">
                      Brand / Company Display Name <span className="text-finish-red">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.company_name}
                      onChange={e => handleChange('company_name', e.target.value)}
                      placeholder="Finish Logistics Inc."
                      className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                        fieldErrors.company_name
                          ? 'border-red-500 bg-red-50 focus:border-red-600'
                          : 'border-gray-300 focus:border-finish-red'
                      }`}
                      required
                    />
                    {fieldErrors.company_name ? (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.company_name}</p>
                    ) : (
                      <p className="text-[11px] text-finish-gray mt-1">
                        Rendered on email headers, page titles, and invoice banners.
                      </p>
                    )}
                  </div>
                </div>

                {/* Email Dispatch & Notification Settings */}
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                    <Mail className="w-4 h-4 text-finish-red" />
                    <h3 className="font-bold text-sm text-finish-charcoal">Email Communication</h3>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-finish-charcoal mb-1">
                      Public Support Email (SUPPORT_EMAIL) <span className="text-finish-red">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.support_email}
                      onChange={e => handleChange('support_email', e.target.value)}
                      placeholder="support@finishlogistics.com"
                      className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                        fieldErrors.support_email
                          ? 'border-red-500 bg-red-50 focus:border-red-600'
                          : 'border-gray-300 focus:border-finish-red'
                      }`}
                      required
                    />
                    {fieldErrors.support_email ? (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.support_email}</p>
                    ) : (
                      <p className="text-[11px] text-finish-gray mt-1">
                        Recipient enquiries, Reply-To email headers, and footer contact references.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-finish-charcoal mb-1">
                      System Sender Signature (SENDER_EMAIL) <span className="text-finish-red">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.sender_email}
                      onChange={e => handleChange('sender_email', e.target.value)}
                      placeholder="Finish Logistics Updates <updates@finishlogistics.com>"
                      className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                        fieldErrors.sender_email
                          ? 'border-red-500 bg-red-50 focus:border-red-600'
                          : 'border-gray-300 focus:border-finish-red'
                      }`}
                      required
                    />
                    {fieldErrors.sender_email ? (
                      <p className="text-[11px] text-red-600 mt-1">{fieldErrors.sender_email}</p>
                    ) : (
                      <p className="text-[11px] text-finish-gray mt-1">
                        Format: Name &lt;email@domain.com&gt; or plain email address for Resend outbound API.
                      </p>
                    )}
                  </div>
                </div>

                {/* Company Contact & Location */}
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4 md:col-span-2">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                    <Building className="w-4 h-4 text-finish-red" />
                    <h3 className="font-bold text-sm text-finish-charcoal">Contact Details & Operations Facility</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Official Phone Number <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.company_phone}
                        onChange={e => handleChange('company_phone', e.target.value)}
                        placeholder="+1 (800) 555-0199"
                        className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                          fieldErrors.company_phone
                            ? 'border-red-500 bg-red-50 focus:border-red-600'
                            : 'border-gray-300 focus:border-finish-red'
                        }`}
                        required
                      />
                      {fieldErrors.company_phone ? (
                        <p className="text-[11px] text-red-600 mt-1">{fieldErrors.company_phone}</p>
                      ) : (
                        <p className="text-[11px] text-finish-gray mt-1">
                          Shown on invoices, customs clearing documents, and customer service modules.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Headquarters / Origin Hub Address
                      </label>
                      <input
                        type="text"
                        value={formData.company_address || ''}
                        onChange={e => handleChange('company_address', e.target.value)}
                        placeholder="Headquarters, 100 Logistics Way, Airport Cargo City"
                        className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-red transition-colors"
                      />
                      <p className="text-[11px] text-finish-gray mt-1">
                        Default address applied to newly generated airwaybills and company footers.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Cargo Handling & Pricing Surcharge Configuration */}
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4 md:col-span-2">
                  <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                    <SettingsIcon className="w-4 h-4 text-finish-orange" />
                    <div>
                      <h3 className="font-bold text-sm text-finish-charcoal">Cargo Handling & Pricing Surcharges</h3>
                      <p className="text-[11px] text-zinc-500">Configure percentage fee increments applied on top of base shipping rate for special handling flags.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Special Handling Fee Increment (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={1}
                          value={formData.handling_fee_percentage ?? 5}
                          onChange={e => handleChange('handling_fee_percentage' as any, e.target.value)}
                          className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-orange pr-10"
                        />
                        <span className="absolute inset-y-0 right-3 flex items-center text-xs text-zinc-500 font-bold">%</span>
                      </div>
                      <p className="text-[11px] text-finish-gray mt-1">
                        Applied on consignments flagged as Fragile, Perishable, High Value, or Hazardous. Default: 5%.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Express / Priority Speed Fee Increment (%)
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min={0}
                          max={200}
                          step={1}
                          value={formData.express_speed_fee_percentage ?? 15}
                          onChange={e => handleChange('express_speed_fee_percentage' as any, e.target.value)}
                          className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-orange pr-10"
                        />
                        <span className="absolute inset-y-0 right-3 flex items-center text-xs text-zinc-500 font-bold">%</span>
                      </div>
                      <p className="text-[11px] text-finish-gray mt-1">
                        Applied when the shipment service tier is set to Express or Priority Freight. Default: 15%.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Company Bank Account & Manual Transfer Fallback Settings */}
                <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4 md:col-span-2">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                    <div className="flex items-center gap-2">
                      <Landmark className="w-5 h-5 text-finish-red" />
                      <div>
                        <h3 className="font-bold text-sm text-finish-charcoal">Company Bank Account &amp; Manual Transfer Settings</h3>
                        <p className="text-[11px] text-zinc-500">
                          Configure banking coordinates for manual customer transfers, invoice settlements, and fallback payments when automated gateways are offline.
                        </p>
                      </div>
                    </div>
                    
                    {/* Manual payment toggle */}
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-finish-charcoal cursor-pointer">
                        Enable Manual Transfer:
                      </label>
                      <button
                        type="button"
                        onClick={() => handleChange('manual_payment_enabled' as any, (!formData.manual_payment_enabled) as any)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                          formData.manual_payment_enabled ? 'bg-green-600' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            formData.manual_payment_enabled ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Bank Name <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.bank_name || ''}
                        onChange={e => handleChange('bank_name' as any, e.target.value)}
                        placeholder="Zenith Bank Plc / GTBank"
                        className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                          fieldErrors.bank_name
                            ? 'border-red-500 bg-red-50 focus:border-red-600'
                            : 'border-gray-300 focus:border-finish-red'
                        }`}
                        required={formData.manual_payment_enabled}
                      />
                      {fieldErrors.bank_name && (
                        <p className="text-[11px] text-red-600 mt-1">{fieldErrors.bank_name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Account Number <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.account_number || ''}
                        onChange={e => handleChange('account_number' as any, e.target.value)}
                        placeholder="1018492019"
                        className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                          fieldErrors.account_number
                            ? 'border-red-500 bg-red-50 focus:border-red-600'
                            : 'border-gray-300 focus:border-finish-red'
                        }`}
                        required={formData.manual_payment_enabled}
                      />
                      {fieldErrors.account_number && (
                        <p className="text-[11px] text-red-600 mt-1">{fieldErrors.account_number}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Account Name / Beneficiary <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="text"
                        value={formData.account_name || ''}
                        onChange={e => handleChange('account_name' as any, e.target.value)}
                        placeholder="Finish Logistics Services Ltd"
                        className={`w-full border rounded px-3 py-2 text-xs focus:outline-none transition-colors ${
                          fieldErrors.account_name
                            ? 'border-red-500 bg-red-50 focus:border-red-600'
                            : 'border-gray-300 focus:border-finish-red'
                        }`}
                        required={formData.manual_payment_enabled}
                      />
                      {fieldErrors.account_name && (
                        <p className="text-[11px] text-red-600 mt-1">{fieldErrors.account_name}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        Sort Code / Routing Number (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.sort_code || ''}
                        onChange={e => handleChange('sort_code' as any, e.target.value)}
                        placeholder="057150013"
                        className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-red transition-colors"
                      />
                      <p className="text-[11px] text-finish-gray mt-1">Used for local clearing house routing.</p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-finish-charcoal mb-1">
                        SWIFT / BIC Code (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.swift_code || ''}
                        onChange={e => handleChange('swift_code' as any, e.target.value)}
                        placeholder="ZEIBNGLA"
                        className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-red transition-colors"
                      />
                      <p className="text-[11px] text-finish-gray mt-1">Used for international wire transfer clearances.</p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-finish-charcoal mb-1">
                      Payment Instructions / Narration Note for Customers
                    </label>
                    <textarea
                      rows={2}
                      value={formData.payment_instructions || ''}
                      onChange={e => handleChange('payment_instructions' as any, e.target.value)}
                      placeholder="Please include your Tracking Number (AWB) in the transfer description or narration. Once transferred, submit your transaction reference or receipt below for immediate clearance."
                      className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-red transition-colors"
                    />
                    <p className="text-[11px] text-finish-gray mt-1">
                      Displayed to customers on the checkout popup when selecting manual direct bank transfer.
                    </p>
                  </div>
                </div>

              </div>

              {/* Form Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs text-finish-gray">
                  {isDirty ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-100 text-amber-800 font-bold">
                      <AlertCircle className="w-3.5 h-3.5" />
                      Unsaved changes
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-green-100 text-green-800 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Settings in sync
                    </span>
                  )}
                  {formData.updated_at && (
                    <span className="hidden sm:inline">
                      Last updated: {new Date(formData.updated_at).toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 border border-gray-300 rounded text-xs font-bold text-finish-charcoal hover:bg-gray-100 transition-colors flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Defaults
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-finish-red px-5 py-2 text-xs font-black inline-flex items-center gap-2 disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Save Settings
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 2: LIVE PREVIEW */}
          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="bg-finish-yellow/15 border border-finish-yellow/40 rounded-lg p-4 flex items-start gap-3">
                <Eye className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <p className="font-bold">Real-time Template Preview</p>
                  <p>
                    Below is an exact visual representation of how your email dispatches, support signatures, and invoice headers render to recipients with current settings.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Email Dispatch Preview */}
                <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                  <div className="bg-gray-100 border-b border-gray-200 px-4 py-2.5 text-xs font-bold text-finish-charcoal flex items-center justify-between">
                    <span>Email Dispatch Header &amp; Footer</span>
                    <span className="text-[10px] bg-finish-yellow px-2 py-0.5 rounded font-black text-finish-charcoal">Resend Template</span>
                  </div>
                  
                  {/* Email Simulator Window */}
                  <div className="p-4 bg-gray-50 text-xs space-y-3">
                    <div className="bg-white border border-gray-200 rounded p-3 text-[11px] space-y-1">
                      <p><strong className="text-gray-500">From:</strong> {formData.sender_email}</p>
                      <p><strong className="text-gray-500">Reply-To:</strong> {formData.support_email}</p>
                      <p><strong className="text-gray-500">Subject:</strong> {formData.company_name} Update - AWB-84920412</p>
                    </div>

                    {/* Email Card Body */}
                    <div className="bg-white border border-gray-200 rounded overflow-hidden shadow-sm">
                      <div className="bg-[#FFCC00] p-3 border-b-2 border-[#D40000] flex justify-between items-center">
                        <span className="font-black text-[#D40000] tracking-wider text-sm uppercase">{formData.company_name}</span>
                        <span className="text-[10px] font-bold text-gray-800 uppercase">Express &amp; Cargo</span>
                      </div>
                      <div className="p-4 space-y-2">
                        <p className="font-bold text-sm text-gray-900">Hello Chioma Nnamdi,</p>
                        <p className="text-gray-600 text-[11px] leading-relaxed">
                          Your shipment order has been registered in the {formData.company_name} logistics network.
                        </p>
                        <div className="bg-gray-50 border border-gray-200 p-2.5 rounded text-[11px]">
                          <p className="text-gray-500 font-bold text-[9px] uppercase">Tracking Deep-link</p>
                          <p className="text-finish-red font-mono font-bold">{formData.app_url}/track/AWB-84920412</p>
                        </div>
                      </div>
                      <div className="bg-[#111111] p-3 text-white text-[10px] space-y-1">
                        <p className="font-bold">{formData.company_name} Support Desk</p>
                        <p className="text-gray-400">
                          For enquiries: <span className="text-[#FFCC00]">{formData.support_email}</span> | Phone: {formData.company_phone}
                        </p>
                        <p className="text-gray-500">&copy; {new Date().getFullYear()} {formData.company_name}. All rights reserved.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Contact Section Preview */}
                <div className="bg-white border border-gray-300 rounded-lg overflow-hidden shadow-sm">
                  <div className="bg-gray-100 border-b border-gray-200 px-4 py-2.5 text-xs font-bold text-finish-charcoal flex items-center justify-between">
                    <span>Invoice Authorization &amp; Enquiries Box</span>
                    <span className="text-[10px] bg-finish-red px-2 py-0.5 rounded font-black text-white">Commercial Invoice</span>
                  </div>

                  <div className="p-5 space-y-4">
                    <div className="border border-gray-200 rounded p-4 bg-gray-50 space-y-3">
                      <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                        <span className="font-bold text-xs text-finish-charcoal">Official Commercial Invoice</span>
                        <span className="font-mono text-xs text-finish-red font-black">INV-928401</span>
                      </div>
                      <div className="text-[11px] text-gray-600 space-y-1">
                        <p><strong>Origin Facility:</strong> {formData.company_address || 'Airport Cargo City'}</p>
                        <p><strong>Support Telephone:</strong> {formData.company_phone}</p>
                      </div>

                      {/* Bank Details on Invoice */}
                      {formData.manual_payment_enabled && (
                        <div className="bg-amber-50/70 border border-amber-200 rounded p-2.5 text-[11px] space-y-1">
                          <p className="font-bold text-amber-900 flex items-center gap-1">
                            <Landmark className="w-3 h-3 text-amber-700" />
                            Official Wire / Bank Transfer Beneficiary:
                          </p>
                          <div className="grid grid-cols-2 gap-1 text-[10.5px] text-gray-700">
                            <div><span className="text-gray-500">Bank:</span> {formData.bank_name || 'Zenith Bank'}</div>
                            <div><span className="text-gray-500">Account:</span> <span className="font-mono font-bold">{formData.account_number || '1018492019'}</span></div>
                            <div className="col-span-2"><span className="text-gray-500">Name:</span> {formData.account_name || 'Finish Logistics Ltd'}</div>
                            {formData.swift_code && <div><span className="text-gray-500">SWIFT:</span> {formData.swift_code}</div>}
                          </div>
                        </div>
                      )}

                      <div className="border-t border-gray-300 pt-3 flex justify-between items-end">
                        <div>
                          <p className="text-[11px] text-gray-700">
                            For enquiries: please email <strong className="text-finish-red">{formData.support_email}</strong>
                          </p>
                          <p className="text-[10px] text-gray-500 mt-0.5">Please mention your Invoice Number on bank transfers.</p>
                        </div>
                        <div className="text-right">
                          <div className="border-b border-gray-400 w-32 mb-1"></div>
                          <span className="text-[10px] font-bold text-gray-700">{formData.company_name} Finance Dept.</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TEST DISPATCH */}
          {activeTab === 'test' && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm max-w-2xl space-y-5">
              <div>
                <h3 className="font-black text-sm text-finish-charcoal mb-1">Test Notification Dispatch</h3>
                <p className="text-xs text-finish-gray">
                  Verify that your sender header ({formData.sender_email}) and reply-to ({formData.support_email}) formatting are constructed properly.
                </p>
              </div>

              {testSuccess && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-800 rounded text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <p>{testSuccess}</p>
                </div>
              )}

              <form onSubmit={handleSendTest} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-finish-charcoal mb-1">
                    Recipient Test Email Address
                  </label>
                  <input
                    type="email"
                    value={testEmail}
                    onChange={e => setTestEmail(e.target.value)}
                    placeholder="admin@finishlogistics.com"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-finish-red"
                    required
                  />
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded p-3 text-[11px] text-gray-600 space-y-1">
                  <p><strong>Configured Sender:</strong> {formData.sender_email}</p>
                  <p><strong>Configured Reply-To:</strong> {formData.support_email}</p>
                  <p><strong>Target App URL:</strong> {formData.app_url}</p>
                </div>

                <button
                  type="submit"
                  disabled={testSending}
                  className="btn-finish-yellow px-5 py-2 text-xs font-black inline-flex items-center gap-2 disabled:opacity-50"
                >
                  {testSending ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-finish-charcoal border-t-transparent rounded-full animate-spin" />
                      Testing Dispatch...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Trigger Test Simulation
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  )
}
