'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  FileText, Shield, Printer, CheckCircle, AlertCircle, 
  ChevronRight, ArrowRight, User, MapPin, Building,
  Mail, Phone, Clock, FileInput, Trash2, Edit2
} from 'lucide-react'

export default function PublicClearingInstructionsPage() {
  const params = useParams()
  const router = useRouter()
  const tracking = (params?.tracking ?? '') as string

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [consignment, setConsignment] = useState<any>(null)
  const [customsConfig, setCustomsConfig] = useState<any>(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Page switcher
  const [page, setPage] = useState<1 | 2>(1)

  // Form states (matching SARS / Section 39 document fields)
  const [dutiesVatAccount, setDutiesVatAccount] = useState('')
  const [vatNumber, setVatNumber] = useState('')
  const [importersCode, setImportersCode] = useState('')
  const [exportersCode, setExportersCode] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [legalEntityName, setLegalEntityName] = useState('')
  
  // Physical Address states
  const [buildingUnit, setBuildingUnit] = useState('')
  const [suburb, setSuburb] = useState('')
  const [addressLine1, setAddressLine1] = useState('')
  const [addressLine2, setAddressLine2] = useState('')
  const [addressLine3, setAddressLine3] = useState('')
  const [cityTown, setCityTown] = useState('')
  const [postalCode, setPostalCode] = useState('')

  // Contact Person states
  const [contactName, setContactName] = useState('')
  const [contactPhone, setContactPhone] = useState('')
  const [contactMobile, setContactMobile] = useState('')
  const [contactEmail, setContactEmail] = useState('')

  // Alt Contact states
  const [altName, setAltName] = useState('')
  const [altPhone, setAltPhone] = useState('')
  const [altMobile, setAltMobile] = useState('')
  const [altEmail, setAltEmail] = useState('')

  // Special instructions & Emails
  const [specialInstructions, setSpecialInstructions] = useState('')
  const [postClearanceEmail1, setPostClearanceEmail1] = useState('')
  const [postClearanceEmail2, setPostClearanceEmail2] = useState('')
  const [postClearanceEmail3, setPostClearanceEmail3] = useState('')
  const [postClearanceEmail4, setPostClearanceEmail4] = useState('')

  // Declaration Signee states
  const [declarantName, setDeclarantName] = useState('')
  const [declarantInitials, setDeclarantInitials] = useState('')
  const [declarantSurname, setDeclarantSurname] = useState('')
  const [declarantDesignation, setDeclarantDesignation] = useState('Director / Owner')
  const [declarantIdPassport, setDeclarantIdPassport] = useState('')
  const [signedLocation, setSignedLocation] = useState('')
  const [signatureData, setSignatureData] = useState('')

  // Signature Canvas Board Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawing = useRef(false)

  // Fetch consignment and customs configurations
  useEffect(() => {
    if (!tracking) return
    const fetchData = async () => {
      try {
        setLoading(true)
        const res = await fetch(`/api/shipments/${tracking}/clearing-instructions?t=${Date.now()}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Failed to load customs data')
        
        const data = json.data
        setConsignment(data.consignment)
        setCustomsConfig(data.customsConfig)

        // Pre-fill receiver details in form fields by default!
        const rx = data.consignment.receiver
        setLegalEntityName(rx.name || '')
        setContactName(rx.name || '')
        setContactEmail(rx.email || '')
        setContactPhone(rx.phone || '')
        
        // Parse current physical address components
        setAddressLine1(rx.address || '')
        setCityTown(rx.city || '')
        setPostalCode(rx.postalCode || '')

        // Default Declarant Location to Receiver's City/Country
        const defaultLocation = `${rx.city || ''}, ${rx.country || ''}`
        setSignedLocation(defaultLocation)

        // Pre-fill previously saved clearing instructions if they exist
        if (data.clearingInstructions) {
          const ci = data.clearingInstructions
          setDutiesVatAccount(ci.dutiesVatAccount || '')
          setVatNumber(ci.vatNumber || '')
          setImportersCode(ci.importersCode || '')
          setExportersCode(ci.exportersCode || '')
          setIdNumber(ci.idNumber || '')
          setLegalEntityName(ci.legalEntityName || rx.name)
          
          setBuildingUnit(ci.physicalAddress?.buildingUnit || '')
          setSuburb(ci.physicalAddress?.suburb || '')
          setAddressLine1(ci.physicalAddress?.addressLine1 || rx.address)
          setAddressLine2(ci.physicalAddress?.addressLine2 || '')
          setAddressLine3(ci.physicalAddress?.addressLine3 || '')
          setCityTown(ci.physicalAddress?.cityTown || rx.city)
          setPostalCode(ci.physicalAddress?.postalCode || rx.postalCode)

          setContactName(ci.contactPerson?.name || rx.name)
          setContactPhone(ci.contactPerson?.phone || rx.phone)
          setContactMobile(ci.contactPerson?.mobile || '')
          setContactEmail(ci.contactPerson?.email || rx.email)

          setAltName(ci.alternativeContact?.name || '')
          setAltPhone(ci.alternativeContact?.phone || '')
          setAltMobile(ci.alternativeContact?.mobile || '')
          setAltEmail(ci.alternativeContact?.email || '')

          setSpecialInstructions(ci.specialInstructions || '')
          setPostClearanceEmail1(ci.postClearanceEmails?.[0] || '')
          setPostClearanceEmail2(ci.postClearanceEmails?.[1] || '')
          setPostClearanceEmail3(ci.postClearanceEmails?.[2] || '')
          setPostClearanceEmail4(ci.postClearanceEmails?.[3] || '')

          setDeclarantName(ci.declarantName || '')
          setDeclarantInitials(ci.declarantInitials || '')
          setDeclarantSurname(ci.declarantSurname || '')
          setDeclarantDesignation(ci.declarantDesignation || 'Director / Owner')
          setDeclarantIdPassport(ci.declarantIdPassport || '')
          setSignedLocation(ci.signedLocation || defaultLocation)
          setSignatureData(ci.signatureData || '')
        }
      } catch (err: any) {
        console.error(err)
        setError(err.message || 'Verification link expired or invalid')
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [tracking])

  // Initialize canvas strokes when moving to Page 2
  useEffect(() => {
    if (page !== 2 || submitted) return
    setTimeout(() => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.strokeStyle = '#000000'
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
    }, 100)
  }, [page, submitted])

  // Signature pad controls
  const startDrawing = (e: any) => {
    isDrawing.current = true
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY

    ctx.beginPath()
    ctx.moveTo(clientX - rect.left, clientY - rect.top)
  }

  const draw = (e: any) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY

    ctx.lineTo(clientX - rect.left, clientY - rect.top)
    ctx.stroke()
  }

  const stopDrawing = () => {
    isDrawing.current = false
    const canvas = canvasRef.current
    if (!canvas) return
    setSignatureData(canvas.toDataURL('image/png'))
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setSignatureData('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!signatureData) {
      alert('Signature is required to complete declaration authorization.')
      return
    }

    setSubmitting(true)
    const payload = {
      dutiesVatAccount,
      vatNumber,
      importersCode,
      exportersCode,
      idNumber,
      legalEntityName,
      physicalAddress: { buildingUnit, suburb, addressLine1, addressLine2, addressLine3, cityTown, postalCode },
      contactPerson: { name: contactName, phone: contactPhone, mobile: contactMobile, email: contactEmail },
      alternativeContact: { name: altName, phone: altPhone, mobile: altMobile, email: altEmail },
      specialInstructions,
      postClearanceEmails: [postClearanceEmail1, postClearanceEmail2, postClearanceEmail3, postClearanceEmail4].filter(Boolean),
      declarantName,
      declarantInitials,
      declarantSurname,
      declarantDesignation,
      declarantIdPassport,
      signedLocation,
      signatureData,
      submittedAt: new Date().toISOString()
    }

    try {
      const res = await fetch(`/api/shipments/${tracking}/clearing-instructions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'submit_instructions',
          data: payload
        })
      })
      if (!res.ok) throw new Error('Failed to submit clearing instructions')
      setSubmitted(true)
    } catch (err: any) {
      alert(err.message || 'Submission failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-finish-gray-pale flex flex-col items-center justify-center font-sans">
        <svg className="animate-spin w-10 h-10 text-finish-red mb-3" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
        <p className="text-sm font-semibold text-finish-charcoal">Verifying Secure Customs Link...</p>
      </div>
    )
  }

  if (error || !consignment) {
    return (
      <div className="min-h-screen bg-finish-gray-pale flex flex-col items-center justify-center p-4 font-sans">
        <div className="bg-white max-w-md w-full rounded-finish shadow-finish border border-finish-gray-light p-8 text-center space-y-4">
          <div className="w-12 h-12 bg-finish-red-light rounded-full flex items-center justify-center mx-auto text-finish-red"><AlertCircle className="w-6 h-6" /></div>
          <h2 className="text-lg font-black text-finish-charcoal">Link Expired or Invalid</h2>
          <p className="text-xs text-finish-gray leading-relaxed">This secure clearing instruction link is incorrect, expired, or has been revoked. Please check your tracking number or contact support.</p>
          <button onClick={() => router.push(`/tracking/${tracking || ''}`)} className="btn-finish-red py-2 px-4 text-xs font-bold w-full">Go to Tracking</button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col font-sans">
      
      {/* Header (No print) */}
      <header className="bg-white border-b-2 border-finish-gray-light py-3 px-4 shadow-sm sticky top-0 z-50 print:hidden">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Finish Logistics" className="h-6 w-auto rounded object-contain" />
            <span className="text-[10px] bg-finish-charcoal text-white font-black px-2 py-0.5 rounded tracking-wide uppercase">Customs Hub</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="text-right text-xs">
              <p className="text-[10px] text-finish-gray font-bold">Secure Customs Portal</p>
              <p className="font-bold text-finish-charcoal">AWB: {tracking}</p>
            </div>
            <button onClick={() => window.print()} className="p-2 border rounded hover:bg-gray-50 text-finish-charcoal" title="Print document template"><Printer className="w-4 h-4" /></button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 py-8 px-4 max-w-4xl mx-auto w-full print:p-0">
        
        {/* Secure Message info banner (No print) */}
        {!submitted && (
          <div className="bg-finish-yellow-light/30 border border-finish-yellow-dark/30 text-finish-charcoal rounded p-4 text-xs font-medium mb-6 flex items-start gap-3 shadow-sm print:hidden">
            <Shield className="w-5 h-5 text-finish-red flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-finish-red uppercase tracking-wider text-[10px] mb-1">Official Customs Action Required</p>
              <p className="leading-relaxed">To clear your incoming consignment <span className="font-mono font-bold text-finish-red">{tracking}</span>, customs regulations require you to verify or submit your Customer Masterfile and clearing authorization. Fill out the form, sign, and click submit.</p>
            </div>
          </div>
        )}

        {submitted ? (
          /* SUCCESS SCREEN */
          <div className="bg-white rounded-finish shadow-finish-lg border border-finish-gray-light p-8 text-center max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-200"><CheckCircle className="w-8 h-8" /></div>
            <h1 className="text-xl font-black text-finish-charcoal">Instructions Submitted Successfully!</h1>
            <p className="text-xs text-finish-gray max-w-sm mx-auto leading-relaxed">Your Customer Masterfile details and clearing instructions have been received by the Finish Logistics Customs Team. The clearance of your shipment <code className="text-finish-red font-bold font-mono bg-finish-gray-pale px-2 py-0.5 rounded">{tracking}</code> is now being processed.</p>
            <div className="border-t border-finish-gray-light pt-4 flex gap-3">
              <button onClick={() => window.print()} className="btn-finish-outline py-2.5 text-xs font-bold flex-1 flex items-center justify-center gap-1.5"><Printer className="w-4 h-4" /> Download/Print Receipt</button>
              <button onClick={() => router.push(`/tracking/${tracking}`)} className="btn-finish-red py-2.5 text-xs font-bold flex-1">Back to Tracking</button>
            </div>
          </div>
        ) : (
          /* MULTI-PAGE DOCUMENT FORM */
          <form onSubmit={handleSubmit} className="bg-white border border-gray-300 shadow-finish rounded p-6 sm:p-10 space-y-8 print:border-none print:shadow-none print:p-0">
            
            {/* Page Title & Body */}
            <div>
              {/* Finish Logistics Banner Block */}
              <div className="bg-[#FFCC00] border-b-4 border-[#D40000] p-4 flex justify-between items-center mb-6">
                <div>
                  <h1 className="text-sm font-black text-[#D40000] uppercase tracking-wider m-0">Finish Logistics</h1>
                  <span className="text-[9px] font-bold text-gray-700">Customs Services & Border Clearance</span>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logo.png" alt="Finish Logistics" className="h-6 w-auto rounded object-contain" />
              </div>

              <div className="text-center space-y-1 mb-6">
                <h2 className="text-base font-black text-finish-charcoal uppercase tracking-wide">Customer Masterfile Data and Clearing Instruction Update</h2>
                <div className="bg-finish-red text-white text-[9px] font-black uppercase py-1.5 px-3 rounded-full inline-block">Customer Details Required for Clearing Shipments</div>
              </div>

              {/* PAGE 1: VALUED CUSTOMER LETTER */}
              {page === 1 ? (
                <div className="space-y-5 text-xs text-finish-charcoal leading-relaxed animate-fade-in">
                  <p>Dear Valued Customer,</p>
                  <p>We are excited to enhance your shipping experience with Finish Logistics! To ensure we can clear your shipments more effectively and accurately, we invite you to provide your details for our Customs Imports Customer Masterfile. By doing so, you&apos;ll help us streamline the clearance process, allowing us to:</p>
                  
                  <ul className="list-disc pl-6 space-y-1.5">
                    <li>Access your information quickly</li>
                    <li>Reduce the need for additional contact regarding clearance details on future shipments</li>
                    <li>Achieve faster clearance and delivery for you!</li>
                  </ul>

                  <p>Additionally, you&apos;ll have the opportunity to include any special clearing instructions that may be important for your shipments.</p>
                  
                  <div className="bg-finish-gray-pale border border-finish-gray-light rounded p-4 space-y-2">
                    <p className="font-bold text-[#D40000] uppercase text-[10px] tracking-wide">Steps to get started:</p>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>Complete the details on the second page of this document.</li>
                      <li>Review all info and add your authorized signature.</li>
                      <li>Submit the document securely.</li>
                    </ol>
                  </div>

                  <p className="font-bold">Note:</p>
                  <ul className="list-disc pl-6 space-y-1.5 text-gray-600">
                    <li>For registered traders, please ensure that the details provided are aligned with <strong>{customsConfig?.customsBodyName || 'the Revenue Authority'}</strong>.</li>
                    <li>Additionally, if the details on future commercial invoices align with the data provided, it will ensure smoother clearance and faster delivery for your shipments.</li>
                  </ul>

                  <p>Thank you for being a valued customer!</p>
                  
                  <div className="pt-3">
                    <p>Regards,</p>
                    <p className="font-black text-[#D40000]">Finish Logistics Customs Team</p>
                  </div>

                  {/* Navigation Button */}
                  <div className="pt-6 border-t border-finish-gray-light flex justify-end print:hidden">
                    <button 
                      type="button" 
                      onClick={() => setPage(2)} 
                      className="btn-finish-red py-3 px-6 text-xs font-bold flex items-center gap-1.5 shadow-md hover:bg-finish-red-dark"
                    >
                      Continue to Form <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                /* PAGE 2: FILLABLE INPUT SHEET */
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Law / Act dynamic citation banner */}
                  <div className="border border-[#bbb] p-3 text-[10px] bg-gray-50 flex items-center justify-between gap-4">
                    <div className="flex-1">
                      In terms of <a href={customsConfig?.customsActUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-finish-red hover:underline">{customsConfig?.customsLawReference}</a>, it is a requirement for Finish Logistics to obtain Clearing Instructions prior to Clearance. This instruction will remain in effect until such time as revoked or amended in writing to Finish Logistics. For more information, please visit <a href={customsConfig?.customsActUrl} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline text-[#0066cc]">{customsConfig?.customsBodyName}</a>.
                    </div>
                    {customsConfig?.customsLogoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={customsConfig.customsLogoUrl} alt={customsConfig.customsBodyName} className="h-8 max-w-[120px] object-contain flex-shrink-0" />
                    )}
                  </div>

                  <div className="bg-finish-red text-white text-[8px] font-black uppercase py-1 px-3 text-center tracking-wide">
                    Customs client registration documentation should accompany every customs clearing instruction
                  </div>

                  {/* Master Account Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Account Number (to be billed)</label>
                      <input type="text" value={dutiesVatAccount} onChange={e => setDutiesVatAccount(e.target.value)} placeholder="e.g. 95029340" className="finish-input text-xs" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">VAT Number / Tax ID</label>
                      <input type="text" value={vatNumber} onChange={e => setVatNumber(e.target.value)} placeholder="e.g. NL852719526B01" className="finish-input text-xs" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Importers Code</label>
                      <input type="text" value={importersCode} onChange={e => setImportersCode(e.target.value)} placeholder="e.g. IMP-4920392" className="finish-input text-xs" />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Exporters Code</label>
                      <input type="text" value={exportersCode} onChange={e => setExportersCode(e.target.value)} placeholder="e.g. EXP-8594032" className="finish-input text-xs" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">Legal Entity Registered Business Name OR Surname of Private Individual</label>
                      <input type="text" value={legalEntityName} onChange={e => setLegalEntityName(e.target.value)} className="finish-input text-xs font-bold text-finish-charcoal" required />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1">ID / Passport Number</label>
                      <input type="text" value={idNumber} onChange={e => setIdNumber(e.target.value)} placeholder="e.g. Passport or NRIC" className="finish-input text-xs" />
                    </div>
                  </div>

                  {/* Physical Address Section */}
                  <div className="border border-finish-gray-light rounded p-4 bg-finish-gray-pale/40 space-y-3">
                    <p className="text-[10px] font-black text-finish-charcoal uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5"><MapPin className="w-3.5 h-3.5 text-finish-red" /> Customs Registered Physical Address</p>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[9px] text-gray-500 mb-0.5">Building / Unit No.</label>
                        <input type="text" value={buildingUnit} onChange={e => setBuildingUnit(e.target.value)} className="finish-input text-xs" />
                      </div>
                      <div>
                        <label className="block text-[9px] text-gray-500 mb-0.5">Suburb</label>
                        <input type="text" value={suburb} onChange={e => setSuburb(e.target.value)} className="finish-input text-xs" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[9px] text-gray-500 mb-0.5">Address Lines</label>
                        <div className="space-y-1.5">
                          <input type="text" value={addressLine1} onChange={e => setAddressLine1(e.target.value)} placeholder="Line 1" className="finish-input text-xs" required />
                          <input type="text" value={addressLine2} onChange={e => setAddressLine2(e.target.value)} placeholder="Line 2" className="finish-input text-xs" />
                          <input type="text" value={addressLine3} onChange={e => setAddressLine3(e.target.value)} placeholder="Line 3" className="finish-input text-xs" />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[9px] text-gray-500 mb-0.5">City / Town</label>
                        <input type="text" value={cityTown} onChange={e => setCityTown(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div>
                        <label className="block text-[9px] text-gray-500 mb-0.5">Postal Code</label>
                        <input type="text" value={postalCode} onChange={e => setPostalCode(e.target.value)} className="finish-input text-xs" />
                      </div>
                    </div>
                  </div>

                  {/* Contacts Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Primary Contact */}
                    <div className="border border-finish-gray-light rounded p-4 space-y-3">
                      <p className="text-[10px] font-black text-finish-charcoal uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5"><User className="w-3.5 h-3.5 text-finish-red" /> Contact Person Details</p>
                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="block text-[8px] text-gray-500 mb-0.5">Full Names</label>
                          <input type="text" value={contactName} onChange={e => setContactName(e.target.value)} className="finish-input text-xs" required />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[8px] text-gray-500 mb-0.5">Phone</label>
                            <input type="text" value={contactPhone} onChange={e => setContactPhone(e.target.value)} className="finish-input text-xs" />
                          </div>
                          <div>
                            <label className="block text-[8px] text-gray-500 mb-0.5">Mobile</label>
                            <input type="text" value={contactMobile} onChange={e => setContactMobile(e.target.value)} className="finish-input text-xs" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[8px] text-gray-500 mb-0.5">E-mail</label>
                          <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} className="finish-input text-xs" required />
                        </div>
                      </div>
                    </div>

                    {/* Alternative Contact */}
                    <div className="border border-finish-gray-light rounded p-4 space-y-3">
                      <p className="text-[10px] font-black text-finish-charcoal uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5"><User className="w-3.5 h-3.5 text-finish-gray" /> Alternative Contact</p>
                      <div className="space-y-2 text-xs">
                        <div>
                          <label className="block text-[8px] text-gray-500 mb-0.5">Full Names</label>
                          <input type="text" value={altName} onChange={e => setAltName(e.target.value)} className="finish-input text-xs" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[8px] text-gray-500 mb-0.5">Phone</label>
                            <input type="text" value={altPhone} onChange={e => setAltPhone(e.target.value)} className="finish-input text-xs" />
                          </div>
                          <div>
                            <label className="block text-[8px] text-gray-500 mb-0.5">Mobile</label>
                            <input type="text" value={altMobile} onChange={e => setAltMobile(e.target.value)} className="finish-input text-xs" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[8px] text-gray-500 mb-0.5">E-mail</label>
                          <input type="email" value={altEmail} onChange={e => setAltEmail(e.target.value)} className="finish-input text-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Special instructions */}
                  <div className="space-y-1">
                    <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider">Special instructions for clearance of shipments (Import / Export)</label>
                    <textarea 
                      value={specialInstructions} 
                      onChange={e => setSpecialInstructions(e.target.value)} 
                      rows={4} 
                      placeholder="Enter any specific clearing / tariff codes, tax rebates, permit details, or special delivery notes here..."
                      className="finish-input text-xs resize-none"
                    />
                  </div>

                  {/* Post clearance notification emails */}
                  <div className="border border-finish-gray-light rounded p-4 space-y-3">
                    <p className="text-[10px] font-black text-finish-charcoal uppercase tracking-wider flex items-center gap-1.5 border-b pb-1.5"><Mail className="w-3.5 h-3.5 text-finish-red" /> Post Clearance Email Notifications</p>
                    <p className="text-[9px] text-finish-gray leading-tight">Clearance paperwork will automatically dispatch to the following e-mail addresses upon clearance of customs:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input type="email" value={postClearanceEmail1} onChange={e => setPostClearanceEmail1(e.target.value)} placeholder="Email address 1" className="finish-input text-xs" />
                      <input type="email" value={postClearanceEmail2} onChange={e => setPostClearanceEmail2(e.target.value)} placeholder="Email address 2" className="finish-input text-xs" />
                      <input type="email" value={postClearanceEmail3} onChange={e => setPostClearanceEmail3(e.target.value)} placeholder="Email address 3" className="finish-input text-xs" />
                      <input type="email" value={postClearanceEmail4} onChange={e => setPostClearanceEmail4(e.target.value)} placeholder="Email address 4" className="finish-input text-xs" />
                    </div>
                  </div>

                  {/* Legal Authorization & Sign-off */}
                  <div className="border border-gray-300 rounded p-5 bg-finish-gray-pale/25 space-y-4">
                    <p className="text-[10px] font-black text-finish-charcoal uppercase tracking-wider border-b pb-1.5">Clearing Authorization Signature & Declaration</p>
                    
                    <p className="text-xs leading-relaxed text-gray-700">
                      I (insert full name below) hereby request Finish Logistics and its clearing affiliates to clear and deliver the goods of the above-mentioned consignment under standard regulatory conditions on my behalf.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block text-[8px] text-gray-500 mb-0.5">Authorized Name (Full name)</label>
                        <input type="text" value={declarantName} onChange={e => setDeclarantName(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div>
                        <label className="block text-[8px] text-gray-500 mb-0.5">Initials</label>
                        <input type="text" value={declarantInitials} onChange={e => setDeclarantInitials(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div>
                        <label className="block text-[8px] text-gray-500 mb-0.5">Surname</label>
                        <input type="text" value={declarantSurname} onChange={e => setDeclarantSurname(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div>
                        <label className="block text-[8px] text-gray-500 mb-0.5">Designation (Title)</label>
                        <input type="text" value={declarantDesignation} onChange={e => setDeclarantDesignation(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div>
                        <label className="block text-[8px] text-gray-500 mb-0.5">ID / Passport Number</label>
                        <input type="text" value={declarantIdPassport} onChange={e => setDeclarantIdPassport(e.target.value)} className="finish-input text-xs" required />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[8px] text-gray-500 mb-0.5">Signed at (Location)</label>
                        <input type="text" value={signedLocation} onChange={e => setSignedLocation(e.target.value)} className="finish-input text-xs" required />
                      </div>
                    </div>

                    {/* Canvas signature board */}
                    <div className="pt-2">
                      <label className="block text-[9px] font-bold text-finish-gray uppercase tracking-wider mb-1.5">Authorized Signature (Draw below)</label>
                      <div className="bg-white border rounded p-1.5 shadow-inner max-w-md">
                        <canvas
                          ref={canvasRef}
                          width={400}
                          height={120}
                          onMouseDown={startDrawing}
                          onMouseMove={draw}
                          onMouseUp={stopDrawing}
                          onMouseLeave={stopDrawing}
                          onTouchStart={startDrawing}
                          onTouchMove={draw}
                          onTouchEnd={stopDrawing}
                          className="w-full bg-[#fafafa] border border-dashed border-gray-300 rounded cursor-crosshair h-28"
                        />
                        <div className="flex gap-2 justify-end mt-1.5">
                          <button type="button" onClick={clearCanvas} className="text-[10px] font-semibold text-finish-gray hover:text-finish-red px-3 py-1 border border-gray-300 rounded bg-white hover:bg-gray-50">
                            Clear Pad
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submission and page back buttons */}
                  <div className="pt-6 border-t border-finish-gray-mid flex justify-between gap-3 print:hidden">
                    <button 
                      type="button" 
                      onClick={() => setPage(1)} 
                      className="btn-finish-outline py-3 px-6 text-xs font-bold"
                    >
                      Back to Instructions
                    </button>
                    
                    <button 
                      type="submit" 
                      disabled={submitting}
                      className="btn-finish-red py-3 px-8 text-xs font-bold flex items-center justify-center gap-2 shadow-md hover:bg-finish-red-dark"
                    >
                      {submitting ? 'Submitting...' : 'Submit Clearing Instructions'}
                    </button>
                  </div>

                </div>
              )}
            </div>

          </form>
        )}

      </main>
      
      {/* Footer copyright */}
      <footer className="py-6 text-center text-xs text-finish-gray border-t mt-12 bg-white print:hidden">
        <p>&copy; {new Date().getFullYear()} Finish Logistics Inc. All rights reserved. Secure connection audited by customs gate authorities.</p>
      </footer>
    </div>
  )
}
