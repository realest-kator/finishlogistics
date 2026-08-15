'use client'

import React, { useState, useEffect, useRef } from 'react'
import { 
  X, Printer, Mail, Save, FileText, CheckCircle, 
  Trash2, Upload, AlertCircle, Edit, Shield
} from 'lucide-react'
import type { Consignment, InvoiceDetails } from '@/lib/types'
import { siteConfig } from '@/config/site'

interface InvoiceModalProps {
  shipment: Consignment
  onClose: () => void
  onSuccess: () => void
}

export default function InvoiceModal({ shipment, onClose, onSuccess }: InvoiceModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<'finish_express' | 'dhl_express' | 'commercial'>(
    (shipment.invoice?.selectedTemplate as any) || 'finish_express'
  )
  const [invoiceNumber, setInvoiceNumber] = useState(
    shipment.invoice?.invoiceNumber || `INV-${shipment.trackingNumber.slice(-8).toUpperCase()}`
  )
  const [vatNumber, setVatNumber] = useState(shipment.invoice?.vatNumber || 'NL852719526B01')
  const [incoterms, setIncoterms] = useState(shipment.invoice?.incoterms || 'DDU')
  const [reasonForExport, setReasonForExport] = useState(shipment.invoice?.reasonForExport || 'Commercial Sale')
  const [declarationName, setDeclarationName] = useState(shipment.invoice?.declarationName || 'Authorized Officer')
  const [dutiesTaxesPaidBy, setDutiesTaxesPaidBy] = useState<'shipper' | 'receiver'>(
    shipment.invoice?.dutiesTaxesPaidBy || 'receiver'
  )

  // Dates
  const defaultInvoiceDate = shipment.invoice?.invoiceDate
    ? new Date(shipment.invoice.invoiceDate).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10)
  const defaultDueDate = shipment.invoice?.paymentDueDate
    ? new Date(shipment.invoice.paymentDueDate).toISOString().slice(0, 10)
    : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const [invoiceDate, setInvoiceDate] = useState(defaultInvoiceDate)
  const [paymentDueDate, setPaymentDueDate] = useState(defaultDueDate)
  
  // Financial charges
  const [shippingCharge, setShippingCharge] = useState<number>(
    shipment.invoice?.charges?.shipping || 120
  )
  const [fuelCharge, setFuelCharge] = useState<number>(
    shipment.invoice?.charges?.fuel || 18
  )
  const [vatRate, setVatRate] = useState<number>(
    shipment.invoice?.charges?.vatRate || 21
  )
  const [otherCharge, setOtherCharge] = useState<number>(
    shipment.invoice?.charges?.other || 0
  )

  // Signature state
  const [signatureData, setSignatureData] = useState<string>(
    shipment.invoice?.signatureData || ''
  )
  
  // Status hooks
  const [saving, setSaving] = useState(false)
  const [emailing, setEmailing] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Customs config states
  const [customsCountry, setCustomsCountry] = useState('South Africa')
  const [customsBodyName, setCustomsBodyName] = useState('South African Revenue Service (SARS)')
  const [customsLawReference, setCustomsLawReference] = useState('Section 39 of the Customs & Excise Act of 1964')
  const [customsLogoUrl, setCustomsLogoUrl] = useState('https://www.sars.gov.za/wp-content/uploads/sars-logo.png')
  const [customsActUrl, setCustomsActUrl] = useState('https://www.sars.gov.za/legal-counsel/customs-excise/')

  const [savingConfig, setSavingConfig] = useState(false)
  const [sendingLink, setSendingLink] = useState(false)

  // Fetch clearing instructions & customs config when opening modal
  useEffect(() => {
    const fetchInstructions = async () => {
      try {
        const res = await fetch(`/api/shipments/${shipment.trackingNumber}/clearing-instructions`)
        if (res.ok) {
          const json = await res.json()
          if (json.data?.customsConfig) {
            const cc = json.data.customsConfig
            setCustomsCountry(cc.country || 'South Africa')
            setCustomsBodyName(cc.customsBodyName || '')
            setCustomsLawReference(cc.customsLawReference || '')
            setCustomsLogoUrl(cc.customsLogoUrl || '')
            setCustomsActUrl(cc.customsActUrl || '')
          }
        }
      } catch (e) {
        console.error('Failed to pre-fetch customs config:', e)
      }
    }
    fetchInstructions()
  }, [shipment.trackingNumber])

  const handleSaveCustomsConfig = async () => {
    setSavingConfig(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/clearing-instructions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'save_config',
          data: {
            country: customsCountry,
            customsBodyName,
            customsLawReference,
            customsLogoUrl,
            customsActUrl
          }
        })
      })
      if (!res.ok) throw new Error('Failed to save customs excise rules')
      setSuccessMsg('Customs excise configuration saved!')
      setTimeout(() => setSuccessMsg(null), 2500)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save config')
    } finally {
      setSavingConfig(false)
    }
  }

  const handleSendClearingLink = async () => {
    setSendingLink(true)
    setErrorMsg(null)
    setSuccessMsg(null)
    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'email_clearing_link'
        })
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to email secure clearing instruction link')
      setSuccessMsg('Secure clearing instruction link emailed to recipient!')
      setTimeout(() => setSuccessMsg(null), 3000)
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send clearing link')
    } finally {
      setSendingLink(false)
    }
  }

  // Drawing Pad Canvas Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawing = useRef(false)

  // Auto-calculated fields
  const subtotal = Number(shippingCharge) + Number(fuelCharge) + Number(otherCharge)
  const vatAmount = Math.round((subtotal * (vatRate / 100)) * 100) / 100
  const grandTotal = Math.round((subtotal + vatAmount) * 100) / 100
  const totalWeight = shipment.packages.reduce((sum, p) => sum + (p.weight || 0), 0)
  const totalValue = shipment.packages.reduce((sum, p) => sum + (p.value || 0), 0)

  // Initialize drawing pad context
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
  }, [selectedTemplate])

  // Canvas drawing event handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawing.current = true
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    let clientX, clientY
    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    ctx.beginPath()
    ctx.moveTo(clientX - rect.left, clientY - rect.top)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    let clientX, clientY
    if ('touches' in e) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    ctx.lineTo(clientX - rect.left, clientY - rect.top)
    ctx.stroke()
  }

  const stopDrawing = () => {
    isDrawing.current = false
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setSignatureData('')
  }

  const saveCanvasSignature = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    setSignatureData(dataUrl)
    setSuccessMsg('Digital signature generated!')
    setTimeout(() => setSuccessMsg(null), 1500)
  }

  // Handle PNG Signature Upload
  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      if (event.target?.result) {
        setSignatureData(event.target.result as string)
        setSuccessMsg('Signature file uploaded!')
        setTimeout(() => setSuccessMsg(null), 1500)
      }
    }
    reader.readAsDataURL(file)
  }

  // Save or Email Invoice action
  const handleAction = async (action: 'save' | 'email') => {
    if (action === 'save') setSaving(true)
    if (action === 'email') setEmailing(true)
    setErrorMsg(null)
    setSuccessMsg(null)

    const invoicePayload: InvoiceDetails = {
      invoiceNumber,
      vatNumber,
      incoterms,
      reasonForExport,
      declarationName,
      signatureData,
      selectedTemplate,
      dutiesTaxesPaidBy,
      invoiceDate: invoiceDate ? new Date(invoiceDate).toISOString() : new Date().toISOString(),
      paymentDueDate: paymentDueDate ? new Date(paymentDueDate).toISOString() : undefined,
      charges: {
        shipping: shippingCharge,
        fuel: fuelCharge,
        vatRate,
        other: otherCharge,
      }
    }

    try {
      const res = await fetch(`/api/shipments/${shipment.trackingNumber}/invoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, invoice: invoicePayload })
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Invoice operation failed')
      
      setSuccessMsg(action === 'save' ? 'Invoice details saved successfully!' : 'Invoice generated & emailed to receiver!')
      onSuccess()
      if (action === 'save') {
        setTimeout(() => setSuccessMsg(null), 2500)
      }
    } catch (err: any) {
      console.error(err)
      setErrorMsg(err.message || 'Action failed')
    } finally {
      setSaving(false)
      setEmailing(false)
    }
  }

  // Trigger browser print
  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="relative bg-white w-full max-w-6xl rounded-finish shadow-finish-lg flex flex-col lg:flex-row overflow-hidden border border-finish-gray-light animate-slide-up print:p-0 print:border-none print:shadow-none print:max-w-full">
          
          {/* LEFT: Controls Panel (HIDDEN IN PRINT) */}
          <div className="w-full lg:w-[450px] bg-finish-gray-pale border-r border-finish-gray-light p-6 flex flex-col justify-between max-h-[85vh] overflow-y-auto print:hidden">
            
            {/* Heading */}
            <div className="space-y-1 mb-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black text-finish-charcoal flex items-center gap-2">
                  <FileText className="w-5 h-5 text-finish-red" /> Document Generator
                </h2>
                <button onClick={onClose} className="p-1 rounded text-finish-gray hover:text-finish-charcoal hover:bg-finish-gray-light" aria-label="Close modal">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-finish-gray font-medium">Create and email high-fidelity invoices for tracking: <code className="text-finish-red font-bold font-mono">{shipment.trackingNumber}</code></p>
            </div>

            {/* Form Settings */}
            <div className="space-y-4">
              
              {/* Template Selection */}
              <div>
                <label className="block text-[10px] font-bold text-finish-gray uppercase tracking-wider mb-1.5">Document Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button"
                    onClick={() => setSelectedTemplate('finish_express')}
                    className={`px-3 py-2 text-xs font-bold border-2 rounded transition-all ${
                      selectedTemplate === 'finish_express' || selectedTemplate === 'dhl_express'
                        ? 'bg-white border-finish-red text-finish-red shadow-sm' 
                        : 'border-finish-gray-light text-finish-charcoal hover:border-finish-gray-mid bg-white'
                    }`}
                  >
                    Finish Express Invoice
                  </button>
                  <button 
                    type="button"
                    onClick={() => setSelectedTemplate('commercial')}
                    className={`px-3 py-2 text-xs font-bold border-2 rounded transition-all ${
                      selectedTemplate === 'commercial' 
                        ? 'bg-white border-finish-red text-finish-red shadow-sm' 
                        : 'border-finish-gray-light text-finish-charcoal hover:border-finish-gray-mid bg-white'
                    }`}
                  >
                    Commercial Invoice
                  </button>
                </div>
              </div>

              <hr className="border-finish-gray-light" />

              {/* Dynamic metadata inputs */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-inv-num" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Invoice Number</label>
                  <input id="modal-inv-num" type="text" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} className="finish-input text-xs" />
                </div>
                <div>
                  <label htmlFor="modal-vat-num" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">VAT Number</label>
                  <input id="modal-vat-num" type="text" value={vatNumber} onChange={e => setVatNumber(e.target.value)} className="finish-input text-xs" />
                </div>
                <div>
                  <label htmlFor="modal-invoice-date" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Invoice Date</label>
                  <input id="modal-invoice-date" type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} className="finish-input text-xs" />
                </div>
                <div>
                  <label htmlFor="modal-due-date" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Payment Due Date</label>
                  <input id="modal-due-date" type="date" value={paymentDueDate} onChange={e => setPaymentDueDate(e.target.value)} className="finish-input text-xs" />
                </div>
              </div>

              {selectedTemplate === 'commercial' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="modal-incoterms" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">INCO Terms</label>
                    <select id="modal-incoterms" value={incoterms} onChange={e => setIncoterms(e.target.value)} className="finish-input text-xs appearance-none">
                      <option value="DDU">DDU (Delivery Duty Unpaid)</option>
                      <option value="DDP">DDP (Delivery Duty Paid)</option>
                      <option value="FOB">FOB (Free On Board)</option>
                      <option value="CIP">CIP (Carriage & Insurance Paid)</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="modal-reason" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Reason for Export</label>
                    <input id="modal-reason" type="text" value={reasonForExport} onChange={e => setReasonForExport(e.target.value)} className="finish-input text-xs" />
                  </div>
                </div>
              )}

              {/* Duties, taxes & declarant name */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="modal-duties" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Duties Paid By</label>
                  <select id="modal-duties" value={dutiesTaxesPaidBy} onChange={e => setDutiesTaxesPaidBy(e.target.value as 'shipper' | 'receiver')} className="finish-input text-xs appearance-none">
                    <option value="receiver">Receiver (DDU)</option>
                    <option value="shipper">Shipper (DDP)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="modal-declarant" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Declarant Name</label>
                  <input id="modal-declarant" type="text" value={declarationName} onChange={e => setDeclarationName(e.target.value)} className="finish-input text-xs" />
                </div>
              </div>

              <hr className="border-finish-gray-light" />

              {/* Pricing & Financial adjustments */}
              <div className="space-y-2">
                <p className="text-[10px] font-black text-finish-charcoal uppercase">Pricing & Finance Settings</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="modal-shipping-charge" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Standard Shipping ($)</label>
                    <input id="modal-shipping-charge" type="number" min="0" value={shippingCharge} onChange={e => setShippingCharge(Number(e.target.value) || 0)} className="finish-input text-xs" />
                  </div>
                  <div>
                    <label htmlFor="modal-fuel-charge" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Fuel Surcharge ($)</label>
                    <input id="modal-fuel-charge" type="number" min="0" value={fuelCharge} onChange={e => setFuelCharge(Number(e.target.value) || 0)} className="finish-input text-xs" />
                  </div>
                  <div>
                    <label htmlFor="modal-vat-rate" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">VAT Rate (%)</label>
                    <input id="modal-vat-rate" type="number" min="0" value={vatRate} onChange={e => setVatRate(Number(e.target.value) || 0)} className="finish-input text-xs" />
                  </div>
                  <div>
                    <label htmlFor="modal-other-charge" className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Other Surcharge ($)</label>
                    <input id="modal-other-charge" type="number" min="0" value={otherCharge} onChange={e => setOtherCharge(Number(e.target.value) || 0)} className="finish-input text-xs" />
                  </div>
                </div>
              </div>

              <hr className="border-finish-gray-light" />

              {/* Customs configuration settings */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-black text-finish-charcoal uppercase">Customs & Law settings</p>
                  <button 
                    type="button" 
                    onClick={handleSaveCustomsConfig}
                    disabled={savingConfig}
                    className="text-[9px] bg-finish-red text-white hover:bg-finish-red-dark px-2 py-0.5 rounded font-bold cursor-pointer"
                  >
                    {savingConfig ? 'Saving...' : 'Save Laws'}
                  </button>
                </div>
                
                <div className="space-y-2 text-xs">
                  <div>
                    <label className="block text-[8px] text-gray-500 mb-0.5">Jurisdiction / Country</label>
                    <input 
                      type="text" 
                      value={customsCountry} 
                      onChange={e => setCustomsCountry(e.target.value)} 
                      placeholder="e.g. South Africa" 
                      className="finish-input text-[11px]" 
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-gray-500 mb-0.5">Customs Authority / Revenue Body</label>
                    <input 
                      type="text" 
                      value={customsBodyName} 
                      onChange={e => setCustomsBodyName(e.target.value)} 
                      placeholder="e.g. South African Revenue Service (SARS)" 
                      className="finish-input text-[11px]" 
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-gray-500 mb-0.5">Excise Law / Legal Reference</label>
                    <input 
                      type="text" 
                      value={customsLawReference} 
                      onChange={e => setCustomsLawReference(e.target.value)} 
                      placeholder="e.g. Section 39 of the Customs & Excise Act of 1964" 
                      className="finish-input text-[11px]" 
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-gray-500 mb-0.5">Revenue Authority Website URL</label>
                    <input 
                      type="url" 
                      value={customsActUrl} 
                      onChange={e => setCustomsActUrl(e.target.value)} 
                      placeholder="e.g. https://www.sars.gov.za/..." 
                      className="finish-input text-[11px]" 
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-gray-500 mb-0.5">Customs Logo Image URL</label>
                    <input 
                      type="text" 
                      value={customsLogoUrl} 
                      onChange={e => setCustomsLogoUrl(e.target.value)} 
                      placeholder="Logo URL" 
                      className="finish-input text-[11px]" 
                    />
                  </div>
                </div>
              </div>

              <hr className="border-finish-gray-light" />

              {/* Signature Board (Draw / File upload) */}
              <div className="space-y-2">
                <p className="text-[10px] font-black text-finish-charcoal uppercase">Authorized Signature Pad</p>
                
                {/* Canvas digital drawing area */}
                <div className="bg-white border border-finish-gray-light rounded p-1.5 shadow-inner">
                  <canvas 
                    ref={canvasRef} 
                    width={380} 
                    height={100} 
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full bg-[#f9f9f9] border border-dashed border-gray-300 rounded cursor-crosshair h-24"
                  />
                  <div className="flex gap-2 justify-between mt-1">
                    <button type="button" onClick={clearCanvas} className="text-[10px] font-semibold text-finish-gray hover:text-finish-red px-2 py-1 border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1">
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                    <button type="button" onClick={saveCanvasSignature} className="text-[10px] font-bold text-finish-charcoal hover:text-finish-red px-2.5 py-1 border border-gray-300 rounded hover:bg-gray-50 flex items-center gap-1">
                      <Edit className="w-3 h-3" /> Apply Signature
                    </button>
                  </div>
                </div>

                {/* File Uploader */}
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-16 border-2 border-dashed border-gray-300 rounded hover:bg-gray-50 cursor-pointer hover:border-finish-red transition-all">
                    <div className="flex items-center gap-2 pt-1 text-finish-gray">
                      <Upload className="w-4 h-4 text-finish-red" />
                      <span className="text-[10px] font-bold">Upload Signature File (PNG / JPG)</span>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
                  </label>
                </div>
              </div>

            </div>

            {/* Error/Success Feedbacks */}
            <div className="mt-4">
              {successMsg && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-finish flex items-center gap-2 mb-3">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                  <span className="font-semibold">{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="p-3 bg-finish-red-light border border-red-200 text-finish-red text-xs rounded-finish flex items-center gap-2 mb-3">
                  <AlertCircle className="w-4 h-4 text-finish-red flex-shrink-0" />
                  <span className="font-semibold">{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-4 border-t border-finish-gray-light">
              <button 
                type="button" 
                onClick={() => handleAction('save')}
                disabled={saving || emailing || sendingLink}
                className="btn-finish-outline py-2.5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {saving ? 'Saving...' : <><Save className="w-4 h-4" /> Save Details & Signature</>}
              </button>
              
              <button 
                type="button" 
                onClick={() => handleAction('email')}
                disabled={saving || emailing || sendingLink}
                className="btn-finish-red py-2.5 text-xs font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                {emailing ? 'Emailing...' : <><Mail className="w-4 h-4" /> Email Document to Recipient</>}
              </button>

              <button 
                type="button" 
                onClick={handleSendClearingLink}
                disabled={saving || emailing || sendingLink}
                className="bg-finish-yellow text-finish-charcoal hover:bg-finish-yellow-dark py-2.5 text-xs font-bold flex items-center justify-center gap-2 rounded transition-colors cursor-pointer"
              >
                {sendingLink ? 'Sending Link...' : <><FileText className="w-4 h-4 text-finish-red" /> Email Clearing Link to Recipient</>}
              </button>

              <button 
                type="button" 
                onClick={handlePrint}
                className="bg-finish-charcoal text-white hover:bg-finish-gray-dark py-2.5 text-xs font-bold flex items-center justify-center gap-2 rounded transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-finish-yellow" /> Print / Save as PDF (A4)
              </button>
            </div>

          </div>

          {/* RIGHT: Live High-fidelity Print Preview Panel */}
          <div className="flex-1 bg-white p-6 max-h-[85vh] overflow-y-auto print:max-h-full print:p-0">
            
            {/* Preview Banner (HIDDEN IN PRINT) */}
            <div className="flex items-center justify-between border-b border-finish-gray-light pb-3 mb-4 bg-finish-yellow-light/50 p-3 rounded border border-finish-yellow-dark/30 print:hidden">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-finish-red" />
                <span className="text-[10px] font-black text-finish-charcoal uppercase">Live Print Document Preview (A4 Scale)</span>
              </div>
              <span className="text-[9px] font-bold bg-finish-charcoal text-white px-2 py-0.5 rounded">PDF Template Preview</span>
            </div>

            {/* INVOICE RENDER VIEW */}
            <div className="bg-white rounded border border-gray-200 p-5 shadow-sm print:border-none print:shadow-none print:p-0 max-w-[800px] mx-auto">
              
              {selectedTemplate === 'finish_express' || selectedTemplate === 'dhl_express' ? (
                /* FINISH LOGISTICS INVOICE VIEW */
                <div>
                  <div className="bg-[#FFCC00] border-b-4 border-[#D40000] p-4 flex justify-between items-center mb-5">
                    <div>
                      <h1 className="text-base font-black text-[#D40000] uppercase italic m-0">Finish Logistics Invoice</h1>
                      <span className="text-[9px] text-gray-700 font-bold">DUTIES & TAXES RECEIPT</span>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.png" alt="Finish Logistics" className="h-6 w-auto object-contain rounded" />
                  </div>

                  <div className="grid grid-cols-2 gap-5 mb-5 text-[10px]">
                    <div className="border-l-3 border-[#D40000] pl-3">
                      <div className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1">Invoice Address Details</div>
                      <strong>{shipment.sender.name}</strong><br/>
                      {shipment.sender.address}<br/>
                      {shipment.sender.city}, {shipment.sender.state || ''} {shipment.sender.postalCode || ''}<br/>
                      <strong>{shipment.sender.country.toUpperCase()}</strong><br/>
                      <span className="text-[9px] text-gray-500">Email: {shipment.sender.email || '-'} | Phone: {shipment.sender.phone || '-'}</span>
                    </div>

                    <div className="bg-gray-50 p-2.5 rounded border border-gray-100">
                      <table className="w-full text-[10px]">
                        <tbody>
                          <tr className="border-b border-gray-200"><td className="py-1 text-gray-500 font-bold">Invoice Number</td><td className="py-1 text-right font-bold font-mono text-xs">{invoiceNumber}</td></tr>
                          <tr className="border-b border-gray-200"><td className="py-1 text-gray-500 font-bold">VAT Number</td><td className="py-1 text-right font-bold font-mono">{vatNumber}</td></tr>
                          <tr className="border-b border-gray-200"><td className="py-1 text-gray-500 font-bold">Invoice Date</td><td className="py-1 text-right font-mono">{invoiceDate ? new Date(invoiceDate).toLocaleDateString('en-GB') : '-'}</td></tr>
                          <tr className="border-b border-gray-200"><td className="py-1 text-gray-500 font-bold">Due Date</td><td className="py-1 text-right font-mono text-[#D40000] font-bold">{paymentDueDate ? new Date(paymentDueDate).toLocaleDateString('en-GB') : '-'}</td></tr>
                          <tr><td className="py-1 text-gray-500 font-bold">Waybill No.</td><td className="py-1 text-right font-bold text-[#D40000] font-mono">{shipment.trackingNumber}</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="text-[9px] font-bold text-[#D40000] uppercase border-b-2 border-[#FFCC00] pb-1 mb-2">Overview Costs</div>
                  <table className="w-full text-[10px] border-collapse mb-4">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200 text-[9px] text-gray-500 font-bold">
                        <th className="p-2 text-left">Type of Service</th>
                        <th className="p-2 text-center">Weight</th>
                        <th className="p-2 text-center">Items</th>
                        <th className="p-2 text-right">Standard Cost</th>
                        <th className="p-2 text-right">Extra Costs</th>
                        <th className="p-2 text-right">Total (Excl. VAT)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-gray-100">
                        <td className="p-2">EXPRESS WORLDWIDE SERVICE</td>
                        <td className="p-2 text-center">{totalWeight.toFixed(2)} kg</td>
                        <td className="p-2 text-center">{shipment.packages.length}</td>
                        <td className="p-2 text-right">${shippingCharge.toFixed(2)}</td>
                        <td className="p-2 text-right">${(fuelCharge + otherCharge).toFixed(2)}</td>
                        <td className="p-2 text-right font-bold">${subtotal.toFixed(2)}</td>
                      </tr>
                      <tr className="font-bold bg-yellow-50/40 border-t border-gray-300">
                        <td className="p-2">Total Costs</td>
                        <td className="p-2 text-center">{totalWeight.toFixed(2)} kg</td>
                        <td className="p-2 text-center">{shipment.packages.length}</td>
                        <td className="p-2 text-right">${shippingCharge.toFixed(2)}</td>
                        <td className="p-2 text-right">${(fuelCharge + otherCharge).toFixed(2)}</td>
                        <td className="p-2 text-right">${subtotal.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="grid grid-cols-2 gap-4 mb-4 text-[10px]">
                    <div className="bg-gray-50 border border-gray-200 p-2.5 rounded">
                      <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-2">Surcharges breakdown</div>
                      <table className="w-full">
                        <tbody>
                          <tr className="border-b border-gray-100"><td className="py-1">FUEL SURCHARGE</td><td className="py-1 text-right font-bold">${fuelCharge.toFixed(2)}</td></tr>
                          {otherCharge > 0 && (
                            <tr className="border-b border-gray-100"><td className="py-1">REMOTE AREA SURCHARGE</td><td className="py-1 text-right font-bold">${otherCharge.toFixed(2)}</td></tr>
                          )}
                          <tr><td className="py-1 font-bold">Total Surcharges</td><td className="py-1 text-right font-bold text-finish-red">${(fuelCharge + otherCharge).toFixed(2)}</td></tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="bg-gray-50 border border-gray-200 p-2.5 rounded">
                      <div className="text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-2">VAT calculation</div>
                      <table className="w-full">
                        <tbody>
                          <tr className="border-b border-gray-100"><td className="py-1">Taxable Subtotal</td><td className="py-1 text-right font-bold">${subtotal.toFixed(2)}</td></tr>
                          <tr className="border-b border-gray-100"><td className="py-1">VAT Rate</td><td className="py-1 text-right font-bold">{vatRate}%</td></tr>
                          <tr><td className="py-1 font-bold">Total VAT Amount</td><td className="py-1 text-right font-bold text-finish-red">${vatAmount.toFixed(2)}</td></tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="text-[9px] font-bold text-[#D40000] uppercase border-b-2 border-[#FFCC00] pb-1 mb-2">Delivery Details (Consignee)</div>
                  <div className="border border-gray-200 rounded p-2.5 bg-gray-50 text-[10px] mb-4">
                    <strong>{shipment.receiver.name}</strong><br/>
                    {shipment.receiver.address}<br/>
                    {shipment.receiver.city}, {shipment.receiver.state || ''} {shipment.receiver.postalCode || ''}<br/>
                    <strong>{shipment.receiver.country.toUpperCase()}</strong><br/>
                    <span className="text-[9px] text-gray-500">Email: {shipment.receiver.email || '-'} | Phone: {shipment.receiver.phone || '-'}</span>
                  </div>

                  <div className="flex justify-between items-end border-t border-gray-300 pt-3">
                    <div className="text-[9px] text-gray-500 max-w-[280px]">
                      Finish Logistics Finance Dept.<br/>
                      Citibank N.A. IBAN: NL12CITI085931029482849<br/>
                      Questions? contact <strong className="text-finish-red">{siteConfig.supportEmail}</strong>
                    </div>

                    <div className="w-64 text-right">
                      <div className="flex justify-between text-[11px] py-0.5"><span>Total (Excl. VAT)</span><strong>${subtotal.toFixed(2)}</strong></div>
                      <div className="flex justify-between text-[11px] py-0.5"><span>VAT (${vatRate}%)</span><strong>${vatAmount.toFixed(2)}</strong></div>
                      <div className="flex justify-between border-t border-[#FFCC00] pt-1.5 text-sm font-black text-[#D40000] bg-yellow-50 p-1.5 rounded">
                        <span>Total Due (USD)</span>
                        <span>${grandTotal.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-end mt-6">
                    <div className="text-[9px] text-gray-400">
                      &copy; {new Date().getFullYear()} Finish Logistics Inc. All rights reserved.
                    </div>
                    <div className="text-left">
                      <div className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Authorized Signature</div>
                      {signatureData ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={signatureData} alt="Authorised Signature" className="max-h-12 max-w-[150px] object-contain block mt-1" />
                      ) : (
                        <div className="h-10 w-36 border-b border-dashed border-gray-300 mt-1"></div>
                      )}
                      <p className="text-[9px] text-gray-500 font-bold border-t border-gray-200 mt-1 pt-1">Finish Logistics Financial Director</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* COMMERCIAL INVOICE VIEW */
                <div>
                  <div className="border-b-2 border-[#D40000] pb-2 mb-4 flex justify-between items-start">
                    <div>
                      <h1 className="text-base font-black text-[#D40000] uppercase tracking-wider m-0">Commercial Invoice</h1>
                      <span className="text-[9px] font-bold text-gray-500">DATE: {new Date(shipment.createdAt || new Date()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/logo.png" alt="Finish Logistics" className="h-6 w-auto object-contain rounded" />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[10px] mb-4">
                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">1</span> Shipper / Exporter</div>
                      <strong>Company Name:</strong> {senderNamePrefix(shipment.sender.name)}<br/>
                      <strong>Address:</strong> {shipment.sender.address}<br/>
                      <strong>City/Town:</strong> {shipment.sender.city}<br/>
                      <strong>State/Country:</strong> {shipment.sender.state || '-'} / {shipment.sender.country.toUpperCase()}<br/>
                      <strong>Contact:</strong> {shipment.sender.name}<br/>
                      <strong>Phone:</strong> {shipment.sender.phone || '-'}
                    </div>

                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">3</span> Ship To (Receiver)</div>
                      <strong>Company Name:</strong> {shipment.receiver.name}<br/>
                      <strong>Address:</strong> {shipment.receiver.address}<br/>
                      <strong>City/Town:</strong> {shipment.receiver.city}<br/>
                      <strong>State/Country:</strong> {shipment.receiver.state || '-'} / {shipment.receiver.country.toUpperCase()}<br/>
                      <strong>Contact:</strong> {shipment.receiver.name}<br/>
                      <strong>Phone:</strong> {shipment.receiver.phone || '-'}
                    </div>

                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">2</span> Airwaybill & Package Details</div>
                      <table className="w-full text-[9px] line-height-tight">
                        <tbody>
                          <tr><td><strong>Airwaybill No.</strong></td><td className="text-right text-[#D40000] font-black font-mono">{shipment.trackingNumber}</td></tr>
                          <tr><td><strong>No. of Pieces:</strong></td><td className="text-right">{shipment.packages.length}</td></tr>
                          <tr><td><strong>Total Weight:</strong></td><td className="text-right">{totalWeight.toFixed(2)} kg</td></tr>
                          <tr><td><strong>Dimensions:</strong></td><td className="text-right">
                            {shipment.packages[0]?.dimensions 
                              ? `${shipment.packages[0].dimensions.length}x${shipment.packages[0].dimensions.width}x${shipment.packages[0].dimensions.height} cm`
                              : 'Standard Box'
                            }
                          </td></tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">4</span> Bill To Details</div>
                      <strong>Option:</strong> {dutiesTaxesPaidBy === 'shipper' ? 'Bill to Shipper (DDP)' : 'Bill to Receiver (DDU)'}<br/>
                      <strong>Company Name:</strong> {dutiesTaxesPaidBy === 'shipper' ? shipment.sender.name : shipment.receiver.name}<br/>
                      <strong>Address:</strong> {dutiesTaxesPaidBy === 'shipper' ? shipment.sender.address : shipment.receiver.address}<br/>
                      <strong>Contact Phone:</strong> {dutiesTaxesPaidBy === 'shipper' ? shipment.sender.phone : shipment.receiver.phone}
                    </div>
                  </div>

                  <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-1 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">5</span> Goods Description & Declared customs value</div>
                  <table className="w-full text-[9px] border border-gray-300 border-collapse mb-3">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-300">
                        <th className="p-2 border-r border-gray-300 text-left">Full Description of Goods</th>
                        <th className="p-2 border-r border-gray-300 text-left" style={{ width: '80px' }}>HS Code</th>
                        <th className="p-2 border-r border-gray-300 text-center" style={{ width: '60px' }}>Pieces</th>
                        <th className="p-2 border-r border-gray-300 text-center" style={{ width: '50px' }}>Currency</th>
                        <th className="p-2 border-r border-gray-300 text-right" style={{ width: '70px' }}>Unit Value</th>
                        <th className="p-2 text-right" style={{ width: '70px' }}>Total Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shipment.packages.map((p, idx) => (
                        <tr key={idx} className="border-b border-gray-200">
                          <td className="p-2 border-r border-gray-300">{p.description}</td>
                          <td className="p-2 border-r border-gray-300 font-mono">8517.13.00</td>
                          <td className="p-2 border-r border-gray-300 text-center">1 Pc</td>
                          <td className="p-2 border-r border-gray-300 text-center">USD</td>
                          <td className="p-2 border-r border-gray-300 text-right">${Number(p.value || 0).toFixed(2)}</td>
                          <td className="p-2 text-right font-bold">${Number(p.value || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                      <tr className="bg-gray-50 font-bold text-[10px]">
                        <td colSpan={4} className="p-2 border-r border-gray-300 text-right">Total Invoice Declared Value</td>
                        <td colSpan={2} className="p-2 text-right text-[#D40000] font-black">${totalValue.toFixed(2)}</td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="grid grid-cols-2 gap-3 text-[10px] mb-3">
                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[8px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">11</span> Terms of Trade (INCO)</div>
                      <div className="flex gap-3 font-semibold mt-1">
                        <div className="flex items-center gap-1"><span className="border border-gray-700 w-3 h-3 flex items-center justify-center text-[8px] font-black">{incoterms === 'FOB' ? '✓' : ''}</span> FOB</div>
                        <div className="flex items-center gap-1"><span className="border border-gray-700 w-3 h-3 flex items-center justify-center text-[8px] font-black">{incoterms === 'DDU' ? '✓' : ''}</span> DDU (DAP)</div>
                        <div className="flex items-center gap-1"><span className="border border-gray-700 w-3 h-3 flex items-center justify-center text-[8px] font-black">{incoterms === 'DDP' ? '✓' : ''}</span> DDP</div>
                        <div className="flex items-center gap-1"><span className="border border-gray-700 w-3 h-3 flex items-center justify-center text-[8px] font-black">{incoterms === 'CIP' ? '✓' : ''}</span> CIP</div>
                      </div>
                      <p className="text-[8px] text-gray-500 mt-2">Destination Port: {shipment.receiver.city}, {shipment.receiver.country}</p>
                    </div>

                    <div className="border border-gray-300 rounded p-2">
                      <div className="bg-gray-100 p-1 font-bold text-[8px] uppercase tracking-wider mb-2 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">12</span> Reason for Export</div>
                      <p className="font-bold text-finish-red mt-1.5">{reasonForExport}</p>
                    </div>
                  </div>

                  <div className="border border-gray-300 rounded p-2 bg-gray-50 text-[9px] line-height-tight mb-3">
                    <span className="font-bold text-[8px] uppercase block mb-1">13 Declared Origin & Trust Statement</span>
                    I declare that all information in this commercial invoice is true, correct, and matching the items being exported. The goods origin is declared to be <strong>SOUTH KOREA</strong>.
                  </div>

                  <div className="border border-gray-300 rounded p-2.5">
                    <div className="bg-gray-100 p-1 font-bold text-[9px] uppercase tracking-wider mb-3 flex items-center"><span className="bg-finish-red text-white text-[8px] rounded-full w-3.5 h-3.5 flex items-center justify-center mr-1">14</span> Declarant Authorisations</div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <strong>Declarant (Name):</strong> {declarationName}<br/>
                        <div className="border-t border-gray-200 mt-3 pt-1 text-[8px] text-gray-400">Name & Title of Declarant</div>
                        <br/>
                        <strong>Exporter Company:</strong> {shipment.sender.name}<br/>
                        <div className="border-t border-gray-200 mt-3 pt-1 text-[8px] text-gray-400">Exporter stamp / Seal reference</div>
                      </div>

                      <div className="text-right flex flex-col justify-end items-end">
                        <div className="text-left w-48">
                          <strong>Signature:</strong>
                          {signatureData ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={signatureData} alt="Signature preview" className="max-h-10 max-w-[150px] object-contain block mt-1" />
                          ) : (
                            <div className="h-8 w-36 border-b border-dashed border-gray-300 mt-1"></div>
                          )}
                          <div className="border-t border-gray-200 mt-2 pt-1 text-[8px] text-gray-400">
                            Signed at: {customsCountry ? `${shipment.receiver.city || 'Customs Port'}, ${customsCountry}` : `${shipment.receiver.city}, ${shipment.receiver.country}`}<br/>
                            Date: {new Date(shipment.createdAt || new Date()).toLocaleDateString('en-GB')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

function senderNamePrefix(name: string): string {
  return name.toLowerCase().includes('anua') ? 'Anua Global' : name
}
