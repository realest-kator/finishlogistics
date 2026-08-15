'use client'

import React, { useState, useId, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft, User, MapPin, Package, Scale,
  CheckCircle, AlertCircle, PlusCircle, Globe, Trash2, Plus,
  Zap, ShoppingCart, Mail, Anchor, Building2, FileText
} from 'lucide-react'
import { useShipments } from '@/contexts/ShipmentContext'
import { siteConfig } from '@/config/site'
import type { CreateConsignmentInput, PackageItem, Address, Division } from '@/lib/types'

// ── Finish Logistics Division configuration ───────────────────────────
const FINISH_DIVISIONS: {
  id: Division
  name: string
  tagline: string
  pattern: string
  example: string
  icon: React.ElementType
  color: string
  bg: string
  border: string
}[] = [
  {
    id: 'express_linehaul',
    name: 'Express Line-Haul (Air Cargo & Time-Definite)',
    tagline: 'International priority air freight & time-definite cargo',
    pattern: 'FL + Date + 5 digits',
    example: 'FL-20260812-98402',
    icon: Zap,
    color: 'text-finish-orange',
    bg: 'bg-finish-orange-light',
    border: 'border-finish-orange',
  },
  {
    id: 'standard_freight',
    name: 'Standard International Freight',
    tagline: 'Commercial bulk cargo, ocean & air freight solutions',
    pattern: 'FL-FRT + 8 digits',
    example: 'FL-FRT-84920194',
    icon: Anchor,
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-500',
  },
  {
    id: 'regional_economy',
    name: 'Regional Economy Parcel',
    tagline: 'Cost-effective regional & cross-border parcel delivery',
    pattern: 'FL-ECO + 8 digits',
    example: 'FL-ECO-39201948',
    icon: Package,
    color: 'text-green-700',
    bg: 'bg-green-50',
    border: 'border-green-500',
  },
]

const COUNTRIES = [
  'Australia', 'Brazil', 'Canada', 'China', 'France', 'Germany',
  'Ghana', 'India', 'Japan', 'Kenya', 'Mexico', 'Netherlands',
  'Nigeria', 'Singapore', 'South Africa', 'South Korea', 'Spain',
  'UAE', 'United Kingdom', 'USA',
]

// ── Empty package template ─────────────────────────────────────────────────
const emptyPackage = (): PackageItem => ({
  description: '',
  weight: 0,
  dimensions: { length: 30, width: 20, height: 10 },
  fragile: false,
  value: 0,
  imageUrl: '',
})

// ── Empty receiver template ────────────────────────────────────────────────
const emptyReceiver = (): Address => ({
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'United Kingdom',
})

// ── Small reusable field components ───────────────────────────────────────
function Field({
  id, label, type = 'text', required = false, error, value, onChange, placeholder, disabled = false
}: {
  id: string; label: string; type?: string; required?: boolean
  error?: string; value: string; onChange: (v: string) => void
  placeholder?: string; disabled?: boolean
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
        {label} {required && <span className="text-finish-red">*</span>}
      </label>
      <input
        id={id} type={type} value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className={`finish-input text-sm ${error ? 'border-finish-red ring-2 ring-finish-red/20' : ''}`}
      />
      {error && <p className="text-xs text-finish-red mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────
function CreateShipmentPageInner() {
  const router = useRouter()
  const { createShipment, getShipment } = useShipments()
  const uid = useId()
  const searchParams = useSearchParams()
  const duplicateTracking = searchParams?.get('duplicate') ?? null

  const [division, setDivision] = useState<Division>('express_linehaul')
  const [step, setStep] = useState<'form' | 'success'>('form')
  const [createdShipments, setCreatedShipments] = useState<{ receiverName: string, trackingNumber: string }[]>([])
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Invoice creation options
  const [sendInvoiceEmail, setSendInvoiceEmail] = useState(false)
  const [invoiceTemplate, setInvoiceTemplate] = useState<'finish_express' | 'commercial'>('finish_express')
  const [customReasonForExport, setCustomReasonForExport] = useState('Commercial Sale')
  const [customIncoterms, setCustomIncoterms] = useState('DDU')
  const [customVatNumber, setCustomVatNumber] = useState('NL852719526B01')
  const [customInvoiceNumber, setCustomInvoiceNumber] = useState('')

  const [formData, setFormData] = useState({
    senderName: siteConfig.name || 'Finish Logistics Hub',
    senderEmail: siteConfig.supportEmail || 'support@finishlogistics.com',
    senderPhone: siteConfig.companyPhone || '+1 (800) 555-0199',
    senderAddress: siteConfig.companyAddress || '100 Logistics Way, Airport Cargo City',
    senderCity: 'New York',
    senderState: 'NY',
    senderPostalCode: '10001',
    senderCountry: 'United States',
    currentLocation: 'New York, United States - Origin Hub',
    estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  })

  const [packages, setPackages] = useState<PackageItem[]>([emptyPackage()])
  const [receivers, setReceivers] = useState<Address[]>([emptyReceiver()])
  const [isDuplicating, setIsDuplicating] = useState(false)

  // Duplication prefill logic
  useEffect(() => {
    if (!duplicateTracking) return

    const loadDuplicateData = async () => {
      setIsDuplicating(true)
      try {
        const consignment = await getShipment(duplicateTracking)
        if (consignment) {
          setFormData({
            senderName: consignment.sender.name || siteConfig.name || 'Finish Logistics Hub',
            senderEmail: consignment.sender.email || siteConfig.supportEmail || 'support@finishlogistics.com',
            senderPhone: consignment.sender.phone || '',
            senderAddress: consignment.sender.address || '100 Logistics Way, Airport Cargo City',
            senderCity: consignment.sender.city || 'New York',
            senderState: consignment.sender.state || 'NY',
            senderPostalCode: consignment.sender.postalCode || '',
            senderCountry: consignment.sender.country || 'United States',
            currentLocation: consignment.currentLocation || 'New York, United States - Origin Hub',
            estimatedDelivery: consignment.estimatedDelivery
              ? new Date(consignment.estimatedDelivery).toISOString().slice(0, 10)
              : new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
          })
          setPackages(consignment.packages && consignment.packages.length > 0 ? consignment.packages : [consignment.package])
          setReceivers([
            {
              name: consignment.receiver.name || '',
              email: consignment.receiver.email || '',
              phone: consignment.receiver.phone || '',
              address: consignment.receiver.address || '',
              city: consignment.receiver.city || '',
              state: consignment.receiver.state || '',
              postalCode: consignment.receiver.postalCode || '',
              country: consignment.receiver.country || 'United Kingdom',
            }
          ])
        }
      } catch (err) {
        console.error('Error loading duplicate shipment:', err)
      } finally {
        setIsDuplicating(false)
      }
    }

    loadDuplicateData()
  }, [duplicateTracking, getShipment])

  const set = (key: keyof typeof formData, val: string) => {
    setFormData(p => ({ ...p, [key]: val }))
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key]; return n })
  }

  // Package helpers
  const setPackageField = (idx: number, field: keyof PackageItem, val: unknown) => {
    setPackages(prev => prev.map((pkg, i) => i === idx ? { ...pkg, [field]: val } : pkg))
  }
  const setPackageDim = (idx: number, dim: 'length' | 'width' | 'height', val: number) => {
    setPackages(prev => prev.map((pkg, i) =>
      i === idx ? { ...pkg, dimensions: { ...pkg.dimensions, [dim]: val } } : pkg
    ))
  }
  const addPackage = () => setPackages(prev => [...prev, emptyPackage()])
  const removePackage = (idx: number) => setPackages(prev => prev.filter((_, i) => i !== idx))

  // Receiver helpers
  const setReceiverField = (idx: number, field: keyof Address, val: string) => {
    setReceivers(prev => prev.map((r, i) => i === idx ? { ...r, [field]: val } : r))
    const errKey = `receiver_${idx}_${field}`
    if (errors[errKey]) {
      setErrors(e => { const n = { ...e }; delete n[errKey]; return n })
    }
  }
  const addReceiver = () => setReceivers(prev => [...prev, emptyReceiver()])
  const removeReceiver = (idx: number) => setReceivers(prev => prev.filter((_, i) => i !== idx))

  const totalWeight = packages.reduce((sum, p) => sum + (p.weight || 0), 0)
  const totalValue = packages.reduce((sum, p) => sum + (p.value || 0), 0)

  const validate = (): boolean => {
    const errs: Record<string, string> = {}
    if (!formData.senderName.trim())        errs.senderName        = 'Required'
    if (!formData.senderEmail.trim())       errs.senderEmail       = 'Required'
    if (!formData.senderCity.trim())        errs.senderCity        = 'Required'
    
    receivers.forEach((receiver, idx) => {
      if (!receiver.name.trim())      errs[`receiver_${idx}_name`]      = 'Required'
      if (!receiver.email.trim())     errs[`receiver_${idx}_email`]     = 'Required'
      if (!receiver.city.trim())      errs[`receiver_${idx}_city`]      = 'Required'
    })

    packages.forEach((pkg, i) => {
      if (!pkg.description.trim()) errs[`pkg_${i}_desc`] = 'Description required'
      if (!pkg.weight || pkg.weight <= 0) errs[`pkg_${i}_weight`] = 'Valid weight required'
      if (!pkg.value && pkg.value !== 0) errs[`pkg_${i}_value`] = 'Declared value required'
    })
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)
    try {
      const results: { receiverName: string; trackingNumber: string }[] = []
      
      for (const receiver of receivers) {
        const generatedInvoiceNumber = customInvoiceNumber.trim() || `INV-${Math.floor(10000000 + Math.random() * 90000000)}`
        const input: CreateConsignmentInput = {
          sender: {
            name: formData.senderName,
            email: formData.senderEmail,
            phone: formData.senderPhone,
            address: formData.senderAddress,
            city: formData.senderCity,
            state: formData.senderState,
            postalCode: formData.senderPostalCode,
            country: formData.senderCountry,
          },
          receiver: {
            name: receiver.name,
            email: receiver.email,
            phone: receiver.phone,
            address: receiver.address,
            city: receiver.city,
            state: receiver.state,
            postalCode: receiver.postalCode,
            country: receiver.country,
          },
          package: packages[0],
          packages,
          currentLocation: formData.currentLocation,
          estimatedDelivery: new Date(formData.estimatedDelivery).toISOString(),
          division,
          invoice: {
            invoiceNumber: generatedInvoiceNumber,
            vatNumber: customVatNumber,
            incoterms: customIncoterms,
            reasonForExport: customReasonForExport,
            declarationName: 'Authorized Finish Logistics Customs Officer',
            sendInvoiceEmail: sendInvoiceEmail,
            selectedTemplate: invoiceTemplate,
            dutiesTaxesPaidBy: customIncoterms === 'DDP' ? 'shipper' : 'receiver',
            invoiceDate: new Date().toISOString(),
            charges: {
              shipping: 120,
              fuel: 18,
              vatRate: 21,
              other: 0
            }
          }
        }
        const result = await createShipment(input)
        results.push({ receiverName: receiver.name, trackingNumber: result.trackingNumber })
      }
      
      setCreatedShipments(results)
      setStep('success')
    } catch (err) {
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  // ── Success screen ─────────────────────────────────────────────────────
  const activeDivision = FINISH_DIVISIONS.find(d => d.id === division) || FINISH_DIVISIONS[0]

  if (step === 'success') {
    return (
      <div className="max-w-lg mx-auto">
        <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish-lg overflow-hidden animate-slide-up">
          <div className="bg-finish-red px-6 py-8 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-9 h-9 text-white" />
            </div>
            <h2 className="text-white font-black text-xl mb-1">
              {createdShipments.length > 1 ? 'Shipments Created!' : 'Shipment Created!'}
            </h2>
            <p className="text-red-200 text-sm">
              {activeDivision.name} · {createdShipments.length} shipment{createdShipments.length > 1 ? 's' : ''} · {packages.length} package{packages.length > 1 ? 's' : ''} each
            </p>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <p className="text-xs font-bold text-finish-gray uppercase tracking-wider mb-3 text-center">Tracking Numbers</p>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {createdShipments.map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-finish-gray-pale border border-finish-gray-light p-3 rounded-finish">
                    <div className="text-left">
                      <p className="text-sm font-bold text-finish-charcoal">{s.receiverName}</p>
                      <p className="text-[10px] text-finish-gray font-medium">{activeDivision.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="text-sm font-mono font-black text-finish-red bg-finish-red-light px-2.5 py-1 rounded">
                        {s.trackingNumber}
                      </code>
                      <a
                        href={`/tracking/${s.trackingNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 rounded text-finish-gray hover:text-finish-red hover:bg-finish-red-light transition-colors"
                        title="View tracking"
                      >
                        <Globe className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-finish-yellow/20 border border-finish-yellow rounded-finish p-3 text-center">
              <p className="text-xs font-semibold text-finish-charcoal">
                Share these tracking numbers with your recipients. They can track their shipments in real time on the public portal.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <Link href="/admin" className="btn-finish-outline flex items-center justify-center gap-2 py-3 text-sm no-underline">
                Back to Dashboard
              </Link>
              <button
                onClick={() => {
                  setStep('form')
                  setCreatedShipments([])
                  setPackages([emptyPackage()])
                  setReceivers([emptyReceiver()])
                }}
                className="text-xs text-finish-gray hover:text-finish-red transition-colors underline mx-auto block font-semibold"
              >
                Create another shipment
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Form ────────────────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-4 text-xs text-finish-gray">
        <Link href="/admin" className="hover:text-finish-red transition-colors flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
        </Link>
        <span>/</span>
        <span className="font-semibold text-finish-charcoal">
          {duplicateTracking ? 'Duplicate Shipment' : 'New Shipment'}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 gap-2">
        <h1 className="text-2xl font-black text-finish-charcoal">
          {duplicateTracking ? 'Duplicate Shipment' : 'Create New Shipment'}
        </h1>
        {duplicateTracking && (
          <span className="text-xs bg-finish-yellow text-finish-charcoal px-3 py-1 rounded font-bold self-start sm:self-auto border border-finish-yellow-dark">
            Source: {duplicateTracking}
          </span>
        )}
      </div>

      {isDuplicating ? (
        <div className="bg-white border border-finish-gray-light rounded-finish p-8 text-center shadow-finish space-y-3">
          <svg className="animate-spin w-8 h-8 text-finish-red mx-auto" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
          <p className="text-sm font-semibold text-finish-charcoal">Loading source shipment details...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">

          {/* ── Step 1: Finish Logistics Service Division ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center gap-2 bg-finish-charcoal">
              <span className="w-6 h-6 bg-finish-yellow text-finish-charcoal text-xs font-black rounded flex items-center justify-center">1</span>
              <h2 className="font-black text-sm text-white">Select Finish Logistics Service Division</h2>
              <span className="ml-auto text-xs text-gray-400">Determines tracking number format</span>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {FINISH_DIVISIONS.map(div => {
                const Icon = div.icon
                const active = division === div.id
                return (
                  <button
                    key={div.id}
                    type="button"
                    onClick={() => setDivision(div.id)}
                    className={`text-left p-4 rounded-finish border-2 transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-finish-red focus:ring-offset-1 ${
                      active
                        ? `${div.bg} ${div.border} shadow-md`
                        : 'border-finish-gray-light hover:border-finish-gray-mid bg-white'
                    }`}
                    aria-pressed={active}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 ${active ? div.bg : 'bg-finish-gray-pale'}`}>
                        <Icon className={`w-4 h-4 ${active ? div.color : 'text-finish-gray'}`} />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-black leading-tight ${active ? div.color : 'text-finish-charcoal'}`}>{div.name}</p>
                        <p className="text-[10px] text-finish-gray mt-0.5">{div.tagline}</p>
                        <div className={`mt-2 px-2 py-1 rounded text-[10px] font-mono font-bold ${active ? `${div.bg} ${div.color}` : 'bg-finish-gray-pale text-finish-gray'}`}>
                          {div.example}
                        </div>
                        <p className="text-[9px] text-finish-gray mt-1 opacity-75">{div.pattern}</p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ── Step 2: Sender Details ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center gap-2 bg-finish-gray-pale">
              <span className="w-6 h-6 bg-finish-charcoal text-white text-xs font-black rounded flex items-center justify-center">2</span>
              <div className="w-5 h-5 rounded bg-finish-charcoal flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <h2 className="font-black text-sm text-finish-charcoal">Sender Details</h2>
            </div>
            <div className="p-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field id={`${uid}-senderName`}       label="Full Name"      required value={formData.senderName}       onChange={v => set('senderName', v)}       error={errors.senderName}       placeholder="John Smith" />
                <Field id={`${uid}-senderEmail`}      label="Email"          required value={formData.senderEmail}      onChange={v => set('senderEmail', v)}      error={errors.senderEmail}      type="email" placeholder="john@example.com" />
                <Field id={`${uid}-senderPhone`}      label="Phone"                   value={formData.senderPhone}      onChange={v => set('senderPhone', v)}      placeholder="+1 555 000 0000" />
                <Field id={`${uid}-senderAddress`}    label="Street Address"          value={formData.senderAddress}    onChange={v => set('senderAddress', v)}    placeholder="123 Main Street" />
                <Field id={`${uid}-senderCity`}       label="City"           required value={formData.senderCity}       onChange={v => set('senderCity', v)}       error={errors.senderCity}       placeholder="San Francisco" />
                <Field id={`${uid}-senderState`}      label="State / Province"        value={formData.senderState}      onChange={v => set('senderState', v)}      placeholder="e.g. CA" />
                <Field id={`${uid}-senderPostalCode`} label="Postal / ZIP Code"       value={formData.senderPostalCode} onChange={v => set('senderPostalCode', v)} placeholder="e.g. 94107" />
                <Field id={`${uid}-senderCountry`}    label="Country"        required value={formData.senderCountry}    onChange={v => set('senderCountry', v)}    placeholder="e.g. USA" />
              </div>
            </div>
          </div>

          {/* ── Step 3: Recipient(s) ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center justify-between bg-finish-gray-pale">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-finish-red text-white text-xs font-black rounded flex items-center justify-center">3</span>
                <div className="w-5 h-5 rounded bg-finish-red flex items-center justify-center">
                  <MapPin className="w-3 h-3 text-white" />
                </div>
                <h2 className="font-black text-sm text-finish-charcoal">
                  Recipient Details
                  <span className="ml-2 text-xs font-semibold text-finish-gray">({receivers.length} recipient{receivers.length !== 1 ? 's' : ''})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={addReceiver}
                className="flex items-center gap-1.5 text-xs font-bold text-finish-red hover:text-red-800 transition-colors px-3 py-1.5 border border-finish-red rounded hover:bg-finish-red hover:text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Add Recipient
              </button>
            </div>

            <div className="divide-y divide-finish-gray-light">
              {receivers.map((receiver, idx) => (
                <div key={idx} className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-finish-charcoal text-white text-xs font-black rounded flex items-center justify-center">{idx + 1}</span>
                      <span className="text-sm font-bold text-finish-charcoal">Recipient {idx + 1}</span>
                    </div>
                    {receivers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeReceiver(idx)}
                        className="text-gray-400 hover:text-finish-red transition-colors p-1 rounded hover:bg-red-50"
                        title="Remove recipient"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field id={`${uid}-receiverName-${idx}`}       label="Full Name"      required value={receiver.name}       onChange={v => setReceiverField(idx, 'name', v)}       error={errors[`receiver_${idx}_name`]}       placeholder="Jane Doe" />
                    <Field id={`${uid}-receiverEmail-${idx}`}      label="Email"          required value={receiver.email}      onChange={v => setReceiverField(idx, 'email', v)}      error={errors[`receiver_${idx}_email`]}      type="email" placeholder="jane@example.com" />
                    <Field id={`${uid}-receiverPhone-${idx}`}      label="Phone"                   value={receiver.phone}      onChange={v => setReceiverField(idx, 'phone', v)}      placeholder="+44 20 7946 0192" />
                    <Field id={`${uid}-receiverAddress-${idx}`}    label="Street Address"          value={receiver.address}    onChange={v => setReceiverField(idx, 'address', v)}    placeholder="456 Parliament Street" />
                    <Field id={`${uid}-receiverCity-${idx}`}       label="City"           required value={receiver.city}       onChange={v => setReceiverField(idx, 'city', v)}       error={errors[`receiver_${idx}_city`]}       placeholder="London" />
                    <Field id={`${uid}-receiverState-${idx}`}      label="State / Province"        value={receiver.state || ''}      onChange={v => setReceiverField(idx, 'state', v)}      placeholder="e.g. Greater London" />
                    <Field id={`${uid}-receiverPostalCode-${idx}`} label="Postal / ZIP Code"       value={receiver.postalCode || ''} onChange={v => setReceiverField(idx, 'postalCode', v)} placeholder="e.g. SW1A 0AA" />
                    <Field id={`${uid}-receiverCountry-${idx}`}    label="Country"        required value={receiver.country}    onChange={v => setReceiverField(idx, 'country', v)}    placeholder="e.g. United Kingdom" />
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-finish-gray-pale border-t border-finish-gray-light">
              <button
                type="button"
                onClick={addReceiver}
                className="flex items-center gap-2 text-xs font-bold text-finish-charcoal hover:text-finish-red transition-colors w-full justify-center py-2 border-2 border-dashed border-gray-300 hover:border-finish-red rounded"
              >
                <Plus className="w-4 h-4" /> Add another recipient for these packages
              </button>
            </div>
          </div>

          {/* ── Step 4: Packages ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center justify-between bg-finish-gray-pale">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 bg-finish-yellow text-finish-charcoal text-xs font-black rounded flex items-center justify-center">4</span>
                <div className="w-5 h-5 rounded bg-finish-yellow flex items-center justify-center">
                  <Package className="w-3 h-3 text-finish-charcoal" />
                </div>
                <h2 className="font-black text-sm text-finish-charcoal">
                  Package Details
                  <span className="ml-2 text-xs font-semibold text-finish-gray">({packages.length} item{packages.length !== 1 ? 's' : ''} · {totalWeight.toFixed(2)} kg · ${totalValue.toLocaleString()} declared)</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={addPackage}
                className="flex items-center gap-1.5 text-xs font-bold text-finish-red hover:text-red-800 transition-colors px-3 py-1.5 border border-finish-red rounded hover:bg-finish-red hover:text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Add Package
              </button>
            </div>

            <div className="divide-y divide-finish-gray-light">
              {packages.map((pkg, idx) => (
                <div key={idx} className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 bg-finish-red text-white text-xs font-black rounded flex items-center justify-center">{idx + 1}</span>
                      <span className="text-sm font-bold text-finish-charcoal">Package {idx + 1}</span>
                    </div>
                    {packages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePackage(idx)}
                        className="text-gray-400 hover:text-finish-red transition-colors p-1 rounded hover:bg-red-50"
                        title="Remove package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {/* Description */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Package Description <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="text"
                        value={pkg.description}
                        onChange={e => setPackageField(idx, 'description', e.target.value)}
                        placeholder="e.g. Electronic Components - Circuit Boards"
                        className={`finish-input text-sm ${errors[`pkg_${idx}_desc`] ? 'border-finish-red ring-2 ring-finish-red/20' : ''}`}
                      />
                      {errors[`pkg_${idx}_desc`] && (
                        <p className="text-xs text-finish-red mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[`pkg_${idx}_desc`]}</p>
                      )}
                    </div>

                    {/* Weight */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Weight (kg) <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="number" min="0" step="0.1"
                        value={pkg.weight || ''}
                        onChange={e => setPackageField(idx, 'weight', parseFloat(e.target.value) || 0)}
                        placeholder="2.5"
                        className={`finish-input text-sm ${errors[`pkg_${idx}_weight`] ? 'border-finish-red ring-2 ring-finish-red/20' : ''}`}
                      />
                      {errors[`pkg_${idx}_weight`] && (
                        <p className="text-xs text-finish-red mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[`pkg_${idx}_weight`]}</p>
                      )}
                    </div>

                    {/* Declared value */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Declared Value (USD) <span className="text-finish-red">*</span>
                      </label>
                      <input
                        type="number" min="0"
                        value={pkg.value || ''}
                        onChange={e => setPackageField(idx, 'value', parseFloat(e.target.value) || 0)}
                        placeholder="500"
                        className={`finish-input text-sm ${errors[`pkg_${idx}_value`] ? 'border-finish-red ring-2 ring-finish-red/20' : ''}`}
                      />
                      {errors[`pkg_${idx}_value`] && (
                        <p className="text-xs text-finish-red mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors[`pkg_${idx}_value`]}</p>
                      )}
                    </div>

                    {/* Dimensions */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Length (cm)</label>
                      <input type="number" min="0" value={pkg.dimensions.length || ''} onChange={e => setPackageDim(idx, 'length', parseFloat(e.target.value) || 0)} placeholder="30" className="finish-input text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Width (cm)</label>
                      <input type="number" min="0" value={pkg.dimensions.width || ''} onChange={e => setPackageDim(idx, 'width', parseFloat(e.target.value) || 0)} placeholder="20" className="finish-input text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Height (cm)</label>
                      <input type="number" min="0" value={pkg.dimensions.height || ''} onChange={e => setPackageDim(idx, 'height', parseFloat(e.target.value) || 0)} placeholder="10" className="finish-input text-sm" />
                    </div>

                    {/* Fragile toggle */}
                    <div className="sm:col-span-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPackageField(idx, 'fragile', !pkg.fragile)}
                        className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-finish-red focus:ring-offset-2 ${pkg.fragile ? 'bg-finish-red' : 'bg-finish-gray-light'}`}
                        role="switch"
                        aria-checked={pkg.fragile}
                      >
                        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${pkg.fragile ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                      <span className="text-sm font-medium text-finish-charcoal">Fragile - Handle with Care</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-finish-gray-pale border-t border-finish-gray-light">
              <button
                type="button"
                onClick={addPackage}
                className="flex items-center gap-2 text-xs font-bold text-finish-charcoal hover:text-finish-red transition-colors w-full justify-center py-2 border-2 border-dashed border-gray-300 hover:border-finish-red rounded"
              >
                <Plus className="w-4 h-4" /> Add another package to this shipment
              </button>
            </div>
          </div>

          {/* ── Step 5: Shipment Logistics ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center gap-2 bg-finish-gray-pale">
              <span className="w-6 h-6 bg-finish-red text-white text-xs font-black rounded flex items-center justify-center">5</span>
              <div className="w-5 h-5 rounded bg-finish-red flex items-center justify-center">
                <Scale className="w-3 h-3 text-white" />
              </div>
              <h2 className="font-black text-sm text-finish-charcoal">Shipment Logistics</h2>
            </div>
            <div className="p-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field id={`${uid}-currentLocation`} label="Origin / Current Location" required value={formData.currentLocation} onChange={v => set('currentLocation', v)} placeholder="e.g. London Heathrow Gateway" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`${uid}-estDelivery`} className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                    Estimated Delivery Date <span className="text-finish-red">*</span>
                  </label>
                  <input
                    id={`${uid}-estDelivery`}
                    type="date"
                    value={formData.estimatedDelivery}
                    onChange={e => set('estimatedDelivery', e.target.value)}
                    min={new Date().toISOString().slice(0, 10)}
                    className="finish-input text-sm"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── Step 6: Commercial Invoice & Customs Settings ── */}
          <div className="bg-white border border-finish-gray-light rounded-finish shadow-finish overflow-hidden">
            <div className="px-5 py-3 border-b border-finish-gray-light flex items-center gap-2 bg-finish-gray-pale">
              <span className="w-6 h-6 bg-finish-red text-white text-xs font-black rounded flex items-center justify-center">6</span>
              <div className="w-5 h-5 rounded bg-finish-red flex items-center justify-center">
                <FileText className="w-3 h-3 text-white" />
              </div>
              <h2 className="font-black text-sm text-finish-charcoal">Commercial Invoice & Customs Settings</h2>
            </div>
            <div className="p-5 space-y-4">
              {/* Option to automatically email invoice */}
              <div className="flex items-center gap-3 p-3 bg-finish-yellow-light/30 border border-finish-yellow-dark/30 rounded-finish">
                <input
                  id={`${uid}-sendInvoice`}
                  type="checkbox"
                  checked={sendInvoiceEmail}
                  onChange={e => setSendInvoiceEmail(e.target.checked)}
                  className="w-4 h-4 accent-finish-red cursor-pointer"
                />
                <div>
                  <label htmlFor={`${uid}-sendInvoice`} className="text-xs font-bold text-finish-charcoal cursor-pointer">
                    Attach & Email Commercial Invoice alongside shipment confirmation
                  </label>
                  <p className="text-[10px] text-finish-gray">If selected, an official invoice will automatically generate and send to the receiver on creation.</p>
                </div>
              </div>

              {sendInvoiceEmail && (
                <div className="grid sm:grid-cols-2 gap-4 pt-2 animate-slide-up">
                  {/* Template selector */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Invoice Template Type</label>
                    <select
                      value={invoiceTemplate}
                      onChange={e => setInvoiceTemplate(e.target.value as 'finish_express' | 'commercial')}
                      className="finish-input text-sm appearance-none"
                    >
                      <option value="finish_express">Finish Logistics Express Invoice Overview</option>
                      <option value="commercial">Finish Logistics Commercial Invoice</option>
                    </select>
                  </div>

                  {/* Custom invoice number */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Invoice Number (optional)</label>
                    <input
                      type="text"
                      value={customInvoiceNumber}
                      onChange={e => setCustomInvoiceNumber(e.target.value)}
                      placeholder="e.g. INV-10029384 (Auto-generated if empty)"
                      className="finish-input text-sm"
                    />
                  </div>

                  {/* Incoterms (DDU/DDP) */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Customs trade terms (INCOTERMS)</label>
                    <select
                      value={customIncoterms}
                      onChange={e => setCustomIncoterms(e.target.value)}
                      className="finish-input text-sm appearance-none"
                    >
                      <option value="DDU">DDU (Delivery Duty Unpaid)</option>
                      <option value="DDP">DDP (Delivery Duty Paid)</option>
                      <option value="FOB">FOB (Free On Board)</option>
                      <option value="CIP">CIP (Carriage & Insurance Paid)</option>
                    </select>
                  </div>

                  {/* Reason for export */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Reason for Export</label>
                    <input
                      type="text"
                      value={customReasonForExport}
                      onChange={e => setCustomReasonForExport(e.target.value)}
                      placeholder="e.g. Commercial Sale / Gift"
                      className="finish-input text-sm"
                    />
                  </div>

                  {/* VAT number */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">VAT / Tax Identification No.</label>
                    <input
                      type="text"
                      value={customVatNumber}
                      onChange={e => setCustomVatNumber(e.target.value)}
                      placeholder="e.g. NL852719526B01"
                      className="finish-input text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Totals summary ── */}
          <div className="bg-finish-yellow/20 border border-finish-yellow rounded p-4 grid grid-cols-3 gap-4 text-center text-sm">
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Total Packages</p>
              <p className="font-black text-finish-charcoal text-lg">{packages.length}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Total Weight</p>
              <p className="font-black text-finish-charcoal text-lg">{totalWeight.toFixed(2)} kg</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-0.5">Declared Value</p>
              <p className="font-black text-finish-charcoal text-lg">${totalValue.toLocaleString()}</p>
            </div>
          </div>

          {/* ── Tracking number preview ── */}
          <div className={`${activeDivision.bg} border ${activeDivision.border} rounded-finish p-4 flex items-center gap-4`}>
            <div className={`w-10 h-10 rounded-finish ${activeDivision.bg} border ${activeDivision.border} flex items-center justify-center flex-shrink-0`}>
              {React.createElement(activeDivision.icon, { className: `w-5 h-5 ${activeDivision.color}` })}
            </div>
            <div>
              <p className={`text-xs font-black uppercase tracking-wider ${activeDivision.color}`}>{activeDivision.name} - Tracking Format</p>
              <code className="font-mono text-sm font-bold text-finish-charcoal">{activeDivision.example}</code>
              <p className="text-[10px] text-finish-gray mt-0.5">{activeDivision.pattern} · Auto-generated on create</p>
            </div>
          </div>

          {/* ── Submit ── */}
          <div className="flex gap-3 pb-6">
            <Link href="/admin" className="flex-1 btn-finish-outline flex items-center justify-center gap-2 py-3.5 text-sm no-underline">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 btn-finish-red flex items-center justify-center gap-2 py-3.5 text-sm"
              id="submit-shipment-btn"
            >
              {saving ? (
                <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Creating...</>
              ) : (
                <><PlusCircle className="w-4 h-4" /> Create {activeDivision.name} Shipment</>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

// Wrap with Suspense to prevent build-time static deoptimization due to useSearchParams
export default function CreateShipmentPage() {
  return (
    <Suspense fallback={
      <div className="max-w-3xl mx-auto p-8 text-center bg-white border border-finish-gray-light rounded-finish shadow-finish">
        <svg className="animate-spin w-8 h-8 text-finish-red mx-auto mb-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
        <p className="text-sm font-semibold text-finish-charcoal">Loading Shipment Creator...</p>
      </div>
    }>
      <CreateShipmentPageInner />
    </Suspense>
  )
}
