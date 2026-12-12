'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Package,
  User,
  MapPin,
  Scale,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Truck,
  AlertCircle,
  Copy,
  Upload,
  X,
  FileText,
  Box,
} from 'lucide-react'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'
import { convertToCanonicalKg } from '@/lib/weight'
import { OFFICIAL_COUNTRY_RATES, OfficialCountryRate, findOfficialCountryRate, calculateCountryShippingCost, calculateShippingPrice } from '@/lib/pricing'
import type { WeightUnit } from '@/lib/weight'

export default function NewShipmentPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1)
  const [availableRates, setAvailableRates] = useState<OfficialCountryRate[]>(OFFICIAL_COUNTRY_RATES)

  // Fetch dynamic destination countries list
  useEffect(() => {
    let isMounted = true
    async function fetchLiveRates() {
      try {
        const res = await fetch('/api/rates', { cache: 'no-store' })
        const data = await res.json()
        if (isMounted && data.success && Array.isArray(data.rates) && data.rates.length > 0) {
          const mapped: OfficialCountryRate[] = data.rates.map((r: any) => ({
            id: r.id,
            country: r.country,
            ratePerKg: r.ratePerKg,
            currency: r.currency || 'NGN',
            flagEmoji: r.flagEmoji || '🌍',
            region: r.region || 'International',
            deliveryTimeDays: r.deliveryTimeDays || '3-5 Business Days',
          }))
          setAvailableRates(mapped)
        }
      } catch (err) {
        console.warn('Could not load dynamic destination countries, using defaults:', err)
      }
    }
    fetchLiveRates()
    return () => {
      isMounted = false
    }
  }, [])

  const [systemSettings, setSystemSettings] = useState<any>(null)

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' })
        const data = await res.json()
        if (data.success && data.settings) {
          setSystemSettings(data.settings)
        }
      } catch (e) {}
    }
    loadSettings()
  }, [])

  // Step 1: Sender State
  const [senderName, setSenderName] = useState('')
  const [senderEmail, setSenderEmail] = useState('')
  const [senderPhone, setSenderPhone] = useState('')
  const [senderAddress, setSenderAddress] = useState('')
  const [senderCity, setSenderCity] = useState('Lagos')
  const [senderState, setSenderState] = useState('Lagos')
  const [senderCountry, setSenderCountry] = useState('Nigeria')

  // Step 2: Recipient State
  const [receiverName, setReceiverName] = useState('')
  const [receiverEmail, setReceiverEmail] = useState('')
  const [receiverPhone, setReceiverPhone] = useState('')
  const [receiverAddress, setReceiverAddress] = useState('')
  const [receiverCity, setReceiverCity] = useState('London')
  const [receiverState, setReceiverState] = useState('Greater London')
  const [receiverCountry, setReceiverCountry] = useState('UK')

  // Read URL query parameters on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const qCountry = urlParams.get('country')
      const qWeight = urlParams.get('weight')
      const qUnit = urlParams.get('unit')

      if (qCountry) {
        const match = findOfficialCountryRate(qCountry)
        if (match) {
          setReceiverCountry(match.country)
          if (match.country === 'USA') {
            setReceiverCity('New York')
            setReceiverState('NY')
          } else if (match.country === 'Canada') {
            setReceiverCity('Toronto')
            setReceiverState('ON')
          } else if (match.country === 'UK') {
            setReceiverCity('London')
            setReceiverState('Greater London')
          } else if (match.country === 'Germany') {
            setReceiverCity('Frankfurt')
            setReceiverState('Hesse')
          } else if (match.country === 'France') {
            setReceiverCity('Paris')
            setReceiverState('Île-de-France')
          }
        } else {
          setReceiverCountry(qCountry)
        }
      }

      if (qWeight) {
        const parsedW = parseFloat(qWeight)
        if (!isNaN(parsedW) && parsedW > 0) {
          setDeclaredWeight(parsedW)
        }
      }

      if (qUnit === 'lb' || qUnit === 'kg') {
        setWeightUnit(qUnit)
      }
    }
  }, [])

  // Step 3: Goods Details State
  const [goodsTitle, setGoodsTitle] = useState('')
  const [goodsCategory, setGoodsCategory] = useState('Electronics & Tech')
  const [goodsQuantity, setGoodsQuantity] = useState(1)
  const [declaredWeight, setDeclaredWeight] = useState<number | string>(3.5)
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg')

  // Optional Dimensions
  const [lengthCm, setLengthCm] = useState<number | string>('')
  const [widthCm, setWidthCm] = useState<number | string>('')
  const [heightCm, setHeightCm] = useState<number | string>('')
  const [dimensionUnit, setDimensionUnit] = useState<'cm' | 'in'>('cm')

  // Special Handling Options
  const [fragile, setFragile] = useState(false)
  const [perishable, setPerishable] = useState(false)
  const [valuable, setValuable] = useState(false)
  const [hazardous, setHazardous] = useState(false)
  const [serviceTier, setServiceTier] = useState<'STANDARD' | 'EXPRESS'>('STANDARD')

  const [goodsNotes, setGoodsNotes] = useState('')
  
  // Media Upload State
  const [imageUrl, setImageUrl] = useState('')
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [createdConsignment, setCreatedConsignment] = useState<any | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [copiedTracking, setCopiedTracking] = useState(false)

  const numericDeclaredWeight = Number(declaredWeight) || 0
  const canonicalDeclaredKg = convertToCanonicalKg(numericDeclaredWeight, weightUnit)
  const calcDestinationRate = calculateCountryShippingCost(
    receiverCountry,
    canonicalDeclaredKg > 0 ? canonicalDeclaredKg : 1,
    availableRates
  )

  const livePriceBreakdown = useMemo(() => {
    if (!receiverCountry) return null
    const weightKg = canonicalDeclaredKg > 0 ? canonicalDeclaredKg : 1
    return calculateShippingPrice({
      destination_country: receiverCountry,
      weight_kg: weightKg,
      dimensions: lengthCm && widthCm && heightCm ? {
        length: Number(lengthCm),
        width: Number(widthCm),
        height: Number(heightCm),
        unit: dimensionUnit
      } : undefined,
      service_tier: serviceTier,
      handling_flags: { fragile, perishable, valuable, hazardous },
      customRates: availableRates,
      express_markup_percent: systemSettings?.express_speed_fee_percentage ?? 25,
      fragile_markup_percent: systemSettings?.fragile_fee_percentage ?? 15,
      valuable_markup_percent: systemSettings?.valuable_fee_percentage ?? 10,
      perishable_markup_percent: systemSettings?.perishable_fee_percentage ?? 20,
      hazardous_markup_percent: systemSettings?.hazardous_fee_percentage ?? 35,
      minimum_route_fare: systemSettings?.minimum_route_fare ?? 5000,
    })
  }, [receiverCountry, canonicalDeclaredKg, lengthCm, widthCm, heightCm, dimensionUnit, serviceTier, fragile, perishable, valuable, hazardous, availableRates, systemSettings])

  // Media Upload Handler (File Upload API integration)
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await processFileUpload(file)
  }

  const handleFileDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file) return
    await processFileUpload(file)
  }

  const processFileUpload = async (file: File) => {
    setUploadError(null)

    // Enforce 10MB limit (or matches server MAX_FILE_SIZE_MB)
    const maxSizeBytes = 10 * 1024 * 1024
    if (file.size > maxSizeBytes) {
      setUploadError(`File size (${(file.size / (1024 * 1024)).toFixed(1)}MB) exceeds the maximum limit of 10MB.`)
      return
    }

    // Enforce MIME types
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setUploadError('Invalid file format. Only JPEG, PNG, and WEBP images are allowed.')
      return
    }

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to upload image')
      }

      setImageUrl(data.url)
      setImagePreviewUrl(data.url)
    } catch (err: any) {
      setUploadError(err.message || 'Image upload failed. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const removeUploadedImage = () => {
    setImageUrl('')
    setImagePreviewUrl(null)
    setUploadError(null)
  }

  // Form submission handler
  const handleSubmitShipment = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const dimensionsObj = {
        length: Number(lengthCm) || 0,
        width: Number(widthCm) || 0,
        height: Number(heightCm) || 0,
        unit: dimensionUnit,
      }

      const payload = {
        sender: {
          name: senderName.trim(),
          email: senderEmail.trim(),
          phone: senderPhone.trim(),
          address: senderAddress.trim(),
          city: senderCity.trim(),
          state: senderState.trim(),
          country: senderCountry.trim(),
        },
        receiver: {
          name: receiverName.trim(),
          email: receiverEmail.trim(),
          phone: receiverPhone.trim(),
          address: receiverAddress.trim(),
          city: receiverCity.trim(),
          state: receiverState.trim(),
          country: receiverCountry.trim(),
        },
        package: {
          description: goodsTitle.trim(),
          weight: canonicalDeclaredKg,
          dimensions: dimensionsObj,
          fragile: fragile || valuable,
          imageUrl: imageUrl.trim() || undefined,
        },
        service_tier: serviceTier,
        goods_info: {
          title: goodsTitle.trim(),
          category: goodsCategory,
          quantity: Number(goodsQuantity) || 1,
          declared_weight: numericDeclaredWeight,
          declared_weight_unit: weightUnit,
          declared_weight_kg: canonicalDeclaredKg,
          dimensions: dimensionsObj,
          handling_flags: { fragile, perishable, valuable, hazardous },
          notes: goodsNotes.trim(),
          image_urls: imageUrl.trim() ? [imageUrl.trim()] : [],
        },
      }

      const res = await fetch('/api/shipments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to register consignment')
      }

      setCreatedConsignment(data.data)
      if (typeof window !== 'undefined' && data.data?.trackingNumber) {
        try {
          const stored = JSON.parse(localStorage.getItem('finish_my_shipments') || '[]')
          if (Array.isArray(stored) && !stored.includes(data.data.trackingNumber)) {
            stored.unshift(data.data.trackingNumber)
            localStorage.setItem('finish_my_shipments', JSON.stringify(stored.slice(0, 50)))
          }
        } catch (e) {
          // Ignore localStorage errors
        }
      }
      setCurrentStep(4) // Move to confirmation
    } catch (err: any) {
      setSubmitError(err.message || 'An error occurred while booking the shipment')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopyTracking = (track: string) => {
    navigator.clipboard.writeText(track)
    setCopiedTracking(true)
    setTimeout(() => setCopiedTracking(false), 2500)
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-zinc-900">
      <PublicHeader />

      {/* Main Content Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Page Title & Breadcrumb */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-bold uppercase tracking-wider mb-2">
            <Link href="/" className="hover:text-finish-orange transition-colors">Home</Link>
            <span>/</span>
            <Link href="/dashboard" className="hover:text-finish-orange transition-colors">Customer Portal</Link>
            <span>/</span>
            <span className="text-zinc-800">New Shipment Booking</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                Shipment Registration & Intake Schedule
              </h1>
              <p className="text-sm text-zinc-600 mt-1">
                Enter shipment origin, destination, and package details to schedule physical intake scale verification.
              </p>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        {currentStep < 4 && (
          <div className="mb-8 bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
            <div className="grid grid-cols-3 gap-2 sm:gap-4">
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className={`flex items-center gap-3 p-2 rounded-lg text-left transition-all ${
                  currentStep === 1
                    ? 'bg-orange-50 border border-orange-200'
                    : currentStep > 1
                    ? 'bg-zinc-50 hover:bg-zinc-100'
                    : 'opacity-60'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                    currentStep === 1
                      ? 'bg-finish-orange text-white'
                      : currentStep > 1
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-300 text-zinc-700'
                  }`}
                >
                  {currentStep > 1 ? '✓' : '1'}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-zinc-900">Sender Details</p>
                  <p className="text-[11px] text-zinc-500">Origin address</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className={`flex items-center gap-3 p-2 rounded-lg text-left transition-all ${
                  currentStep === 2
                    ? 'bg-orange-50 border border-orange-200'
                    : currentStep > 2
                    ? 'bg-zinc-50 hover:bg-zinc-100'
                    : 'opacity-60'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                    currentStep === 2
                      ? 'bg-finish-orange text-white'
                      : currentStep > 2
                      ? 'bg-emerald-600 text-white'
                      : 'bg-zinc-300 text-zinc-700'
                  }`}
                >
                  {currentStep > 2 ? '✓' : '2'}
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-zinc-900">Recipient Details</p>
                  <p className="text-[11px] text-zinc-500">Destination address</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className={`flex items-center gap-3 p-2 rounded-lg text-left transition-all ${
                  currentStep === 3
                    ? 'bg-orange-50 border border-orange-200'
                    : 'opacity-60'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black ${
                    currentStep === 3
                      ? 'bg-finish-orange text-white'
                      : 'bg-zinc-300 text-zinc-700'
                  }`}
                >
                  3
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-bold text-zinc-900">Package & Specifications</p>
                  <p className="text-[11px] text-zinc-500">Goods & photo</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: CLEAN CONFIRMATION SCREEN */}
        {currentStep === 4 && createdConsignment && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-10 shadow-sm text-center max-w-2xl mx-auto space-y-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold uppercase tracking-wider">
              Shipment Submitted Successfully - Under Review
            </span>

            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
              Shipment Registered!
            </h2>
            <p className="text-sm text-zinc-600 max-w-lg mx-auto">
              Your shipment is scheduled in the Finish Logistics network. Please drop off the goods at any hub or have our courier collect it for physical scale verification.
            </p>

            {/* Tracking Number Card */}
            <div className="my-6 bg-zinc-50 border-2 border-dashed border-zinc-300 rounded-xl p-5 max-w-md mx-auto">
              <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Official Waybill / Tracking Number
              </p>
              <p className="text-2xl sm:text-3xl font-black font-mono text-finish-orange tracking-wider">
                {createdConsignment.trackingNumber}
              </p>
              <button
                type="button"
                onClick={() => handleCopyTracking(createdConsignment.trackingNumber)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 bg-white border border-zinc-300 px-3 py-1.5 rounded-md hover:bg-zinc-100 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedTracking ? 'Copied to Clipboard!' : 'Copy Tracking Number'}
              </button>
            </div>

            {/* Summary Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left max-w-md mx-auto text-xs">
              <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                <p className="text-zinc-500 font-bold uppercase">Declared Weight</p>
                <p className="text-sm font-black text-zinc-800 mt-1">
                  {createdConsignment.goods_info?.declared_weight || createdConsignment.package?.weight} {createdConsignment.goods_info?.declared_weight_unit || 'kg'} ({createdConsignment.goods_info?.declared_weight_kg || createdConsignment.package?.weight} kg)
                </p>
              </div>

              <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-200">
                <p className="text-zinc-500 font-bold uppercase">Destination</p>
                <p className="text-sm font-black text-zinc-800 mt-1">
                  {createdConsignment.receiver?.city}, {createdConsignment.receiver?.country}
                </p>
              </div>
            </div>

            {/* Uploaded Package Image Preview if present */}
            {createdConsignment.goods_info?.image_urls?.[0] && (
              <div className="pt-2 max-w-xs mx-auto">
                <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Attached Package Photo</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={createdConsignment.goods_info.image_urls[0]}
                  alt="Package Goods"
                  className="w-full h-32 object-cover rounded-xl border border-zinc-300 shadow-xs"
                />
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href={`/tracking/${createdConsignment.trackingNumber}`}
                className="w-full sm:w-auto px-6 py-3 bg-finish-orange hover:bg-finish-orange-dark text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4" />
                <span>Track Shipment Progress</span>
              </Link>
              <Link
                href="/"
                className="w-full sm:w-auto px-5 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 font-bold text-sm rounded-xl transition-colors"
              >
                Return to Home
              </Link>
            </div>
          </div>
        )}

        {/* STEP FORM 1-3 */}
        {currentStep < 4 && (
          <form onSubmit={handleSubmitShipment} noValidate>
            
            {/* STEP 1: SENDER DETAILS */}
            {currentStep === 1 && (
              <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
                  <User className="w-5 h-5 text-finish-orange" />
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">Step 1: Sender & Origin Information</h2>
                    <p className="text-xs text-zinc-500">Enter pickup address and sender contact details</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">
                      Sender Full Name / Company <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Adeyemi Commercial Ltd or Folake Adeleke"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        placeholder="sender@domain.com"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={senderPhone}
                        onChange={(e) => setSenderPhone(e.target.value)}
                        placeholder="+234 802 345 6789"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">
                      Street Address / Pickup Location <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={senderAddress}
                      onChange={(e) => setSenderAddress(e.target.value)}
                      placeholder="Plot 14, Commercial Avenue, Ikeja"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">City</label>
                      <input
                        type="text"
                        required
                        value={senderCity}
                        onChange={(e) => setSenderCity(e.target.value)}
                        placeholder="Lagos"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">State / Province</label>
                      <input
                        type="text"
                        required
                        value={senderState}
                        onChange={(e) => setSenderState(e.target.value)}
                        placeholder="Lagos"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">Country</label>
                      <input
                        type="text"
                        required
                        value={senderCountry}
                        onChange={(e) => setSenderCountry(e.target.value)}
                        placeholder="Nigeria"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!senderName || !senderEmail || !senderPhone || !senderAddress) {
                          alert('Please fill all required sender fields.')
                          return
                        }
                        setCurrentStep(2)
                      }}
                      className="px-5 py-2.5 bg-finish-orange text-white font-bold rounded-lg hover:bg-finish-orange-dark transition-colors flex items-center gap-2"
                    >
                      <span>Continue to Recipient Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: RECIPIENT DETAILS */}
            {currentStep === 2 && (
              <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
                  <MapPin className="w-5 h-5 text-finish-orange" />
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">Step 2: Recipient & Destination Information</h2>
                    <p className="text-xs text-zinc-500">Enter delivery address and consignee contact details</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">
                      Recipient Full Name / Organization <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={receiverName}
                      onChange={(e) => setReceiverName(e.target.value)}
                      placeholder="e.g. Chioma Nnamdi or Apex Solutions"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">
                        Recipient Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={receiverEmail}
                        onChange={(e) => setReceiverEmail(e.target.value)}
                        placeholder="recipient@domain.com"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">
                        Recipient Phone <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={receiverPhone}
                        onChange={(e) => setReceiverPhone(e.target.value)}
                        placeholder="+234 814 555 0192"
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">
                      Delivery Street Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={receiverAddress}
                      onChange={(e) => setReceiverAddress(e.target.value)}
                      placeholder="Suite 402, Garki Mall, Area 11"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                    />
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">
                        Destination Country <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={receiverCountry}
                        onChange={(e) => {
                          const val = e.target.value
                          setReceiverCountry(val)
                          const match = findOfficialCountryRate(val, availableRates)
                          if (match) {
                            if (match.country === 'USA') { setReceiverCity('New York'); setReceiverState('NY') }
                            else if (match.country === 'Canada') { setReceiverCity('Toronto'); setReceiverState('ON') }
                            else if (match.country === 'UK') { setReceiverCity('London'); setReceiverState('Greater London') }
                            else if (match.country === 'Germany') { setReceiverCity('Frankfurt'); setReceiverState('Hesse') }
                            else if (match.country === 'France') { setReceiverCity('Paris'); setReceiverState('Île-de-France') }
                            else if (match.country === 'Holland') { setReceiverCity('Rotterdam'); setReceiverState('South Holland') }
                            else if (match.country === 'Netherland') { setReceiverCity('Amsterdam'); setReceiverState('North Holland') }
                            else if (match.country === 'Italy') { setReceiverCity('Rome'); setReceiverState('Lazio') }
                            else if (match.country === 'Belgium') { setReceiverCity('Brussels'); setReceiverState('Brussels') }
                            else if (match.country === 'Ireland (Dublin)') { setReceiverCity('Dublin'); setReceiverState('Leinster') }
                            else if (match.country === 'Czech Rep') { setReceiverCity('Prague'); setReceiverState('Central Bohemia') }
                            else if (match.country === 'Denmark') { setReceiverCity('Copenhagen'); setReceiverState('Capital Region') }
                            else if (match.country === 'Austria') { setReceiverCity('Vienna'); setReceiverState('Vienna') }
                            else if (match.country === 'Hungary') { setReceiverCity('Budapest'); setReceiverState('Central Hungary') }
                            else if (match.country === 'Poland') { setReceiverCity('Warsaw'); setReceiverState('Masovian') }
                            else if (match.country === 'Sweden') { setReceiverCity('Stockholm'); setReceiverState('Stockholm County') }
                          }
                        }}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      >
                        <optgroup label="Approved International Destination Countries">
                          {availableRates.map((rate) => (
                            <option key={rate.id} value={rate.country}>
                              {rate.flagEmoji} {rate.country} ({rate.deliveryTimeDays})
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Domestic & Other">
                          <option value="Nigeria">🇳🇬 Nigeria (Domestic Express Network)</option>
                          <option value="Ghana">🇬🇭 Ghana (ECOWAS Regional)</option>
                          <option value="Other">🌍 Other International Destination</option>
                        </optgroup>
                      </select>

                      {/* Live Destination Pricing Rate Callout */}
                      {calcDestinationRate && (
                        <div className="mt-2.5 p-4 bg-white border border-slate-200 border-l-4 border-l-finish-orange rounded-xl shadow-xs space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <span className="text-2xl flex-shrink-0">{calcDestinationRate.flagEmoji}</span>
                              <div>
                                <p className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                                  <span>Shipping to {calcDestinationRate.country}</span>
                                </p>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  Delivery Window: {calcDestinationRate.deliveryTimeDays}
                                </p>
                              </div>
                            </div>
                            <div className="text-left sm:text-right">
                              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Estimated price</p>
                              <p className="text-2xl font-bold text-slate-900 font-mono">
                                ₦{calcDestinationRate.totalCost.toLocaleString()}+
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-400">
                            *Estimate only. Final price confirmed after physical weight verification.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-bold text-zinc-700 mb-1">City <span className="text-red-500">*</span></label>
                        <input
                          type="text"
                          required
                          value={receiverCity}
                          onChange={(e) => setReceiverCity(e.target.value)}
                          placeholder="City / Municipality"
                          className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-zinc-700 mb-1">State / Province / Region</label>
                        <input
                          type="text"
                          required
                          value={receiverState}
                          onChange={(e) => setReceiverState(e.target.value)}
                          placeholder="State or Region"
                          className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold rounded-lg hover:bg-zinc-200 transition-colors flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!receiverName || !receiverEmail || !receiverPhone || !receiverAddress) {
                          alert('Please fill all required recipient fields.')
                          return
                        }
                        setCurrentStep(3)
                      }}
                      className="px-5 py-2.5 bg-finish-orange text-white font-bold rounded-lg hover:bg-finish-orange-dark transition-colors flex items-center gap-2"
                    >
                      <span>Continue to Package & Specifications</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: GOODS & SPECIFICATIONS */}
            {currentStep === 3 && (
              <div className="bg-white border border-zinc-200 rounded-xl p-6 shadow-xs space-y-6">
                <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
                  <Package className="w-5 h-5 text-finish-orange" />
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">Step 3: Goods Specification & Media Upload</h2>
                    <p className="text-xs text-zinc-500">Provide package details, declared gross weight, and upload goods photo</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">
                      Goods Description / Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={goodsTitle}
                      onChange={(e) => setGoodsTitle(e.target.value)}
                      placeholder="e.g. Server motherboards & IT hardware equipment"
                      className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">Category</label>
                      <select
                        value={goodsCategory}
                        onChange={(e) => setGoodsCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none"
                      >
                        <option value="Electronics & Tech">Electronics & IT Hardware</option>
                        <option value="Apparel & Textiles">Apparel, Fashion & Textiles</option>
                        <option value="Food & Agriculture">Food, Agro & Perishables</option>
                        <option value="Medical & Healthcare">Medical & Diagnostic Supplies</option>
                        <option value="Industrial & Auto">Machinery & Automotive Parts</option>
                        <option value="Documents & Legal">Documents & Certificates</option>
                        <option value="General Cargo">General Merchandise</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold text-zinc-700 mb-1">Quantity (Items)</label>
                      <input
                        type="number"
                        min={1}
                        value={goodsQuantity}
                        onChange={(e) => setGoodsQuantity(Number(e.target.value) || 1)}
                        className="w-full px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Weight & Unit Input */}
                  <div className="bg-orange-50/60 border border-orange-200 rounded-xl p-4 overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                      <label className="font-bold text-zinc-900 flex items-center gap-1.5">
                        <Scale className="w-4 h-4 text-finish-orange" />
                        <span>Declared Gross Weight <span className="text-red-500">*</span></span>
                      </label>
                      <span className="text-[11px] text-zinc-600 font-medium">
                        Converted: <strong className="text-zinc-900">{canonicalDeclaredKg} kg</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2 w-full min-w-0">
                      <input
                        type="number"
                        step="0.01"
                        min={0.1}
                        required
                        value={declaredWeight}
                        onChange={(e) => setDeclaredWeight(e.target.value)}
                        className="flex-1 min-w-0 px-3.5 py-2.5 bg-white border border-zinc-300 rounded-lg text-xs font-bold text-zinc-900 focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                      <div className="flex bg-zinc-200 rounded-lg p-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setWeightUnit('kg')}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                            weightUnit === 'kg' ? 'bg-finish-orange text-white shadow-xs' : 'text-zinc-700 hover:text-zinc-900'
                          }`}
                        >
                          KG
                        </button>
                        <button
                          type="button"
                          onClick={() => setWeightUnit('lb')}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                            weightUnit === 'lb' ? 'bg-finish-orange text-white shadow-xs' : 'text-zinc-700 hover:text-zinc-900'
                          }`}
                        >
                          LB
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Optional Dimensions */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="font-bold text-zinc-700">Package Dimensions (L × W × H) - Optional</label>
                      <div className="flex gap-1 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setDimensionUnit('cm')}
                          className={`px-2 py-0.5 rounded font-bold ${
                            dimensionUnit === 'cm' ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          CM
                        </button>
                        <button
                          type="button"
                          onClick={() => setDimensionUnit('in')}
                          className={`px-2 py-0.5 rounded font-bold ${
                            dimensionUnit === 'in' ? 'bg-zinc-900 text-white' : 'bg-zinc-200 text-zinc-700'
                          }`}
                        >
                          IN
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="number"
                        placeholder={`Length (${dimensionUnit})`}
                        value={lengthCm}
                        onChange={(e) => setLengthCm(e.target.value)}
                        className="w-full min-w-0 px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                      <input
                        type="number"
                        placeholder={`Width (${dimensionUnit})`}
                        value={widthCm}
                        onChange={(e) => setWidthCm(e.target.value)}
                        className="w-full min-w-0 px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                      <input
                        type="number"
                        placeholder={`Height (${dimensionUnit})`}
                        value={heightCm}
                        onChange={(e) => setHeightCm(e.target.value)}
                        className="w-full min-w-0 px-3.5 py-2.5 bg-zinc-50 border border-zinc-300 rounded-lg text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange"
                      />
                    </div>
                  </div>

                  {/* Delivery Speed Options */}
                  <div>
                    <label className="block font-bold text-zinc-700 mb-2">Delivery Speed Options</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setServiceTier('STANDARD')}
                        className={`p-3 border rounded-xl text-left transition-all ${
                          serviceTier === 'STANDARD'
                            ? 'bg-orange-50 border-finish-orange text-orange-900 font-bold ring-1 ring-finish-orange'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                        }`}
                      >
                        <div className="text-xs font-bold">Standard Air Freight</div>
                        <div className="text-[10px] text-zinc-500 font-normal">Base Rate (+0%)</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setServiceTier('EXPRESS')}
                        className={`p-3 border rounded-xl text-left transition-all ${
                          serviceTier === 'EXPRESS'
                            ? 'bg-orange-50 border-finish-orange text-orange-900 font-bold ring-1 ring-finish-orange'
                            : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                        }`}
                      >
                        <div className="text-xs font-bold">Express Delivery</div>
                        <div className="text-[10px] text-finish-orange font-bold">
                          Express {systemSettings?.express_speed_fee_percentage ? `(+${systemSettings.express_speed_fee_percentage}%)` : ''}
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Special Handling Options */}
                  <div>
                    <label className="block font-bold text-zinc-700 mb-2">Handling & Protection Options</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-all ${
                        fragile ? 'bg-orange-50 border-orange-300 text-orange-900 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={fragile}
                          onChange={(e) => setFragile(e.target.checked)}
                          className="rounded text-finish-orange focus:ring-finish-orange"
                        />
                        <span className="text-xs">
                          Fragile {systemSettings?.fragile_fee_percentage ? `(+${systemSettings.fragile_fee_percentage}%)` : ''}
                        </span>
                      </label>

                      <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-all ${
                        perishable ? 'bg-orange-50 border-orange-300 text-orange-900 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={perishable}
                          onChange={(e) => setPerishable(e.target.checked)}
                          className="rounded text-finish-orange focus:ring-finish-orange"
                        />
                        <span className="text-xs">
                          Perishable {systemSettings?.perishable_fee_percentage ? `(+${systemSettings.perishable_fee_percentage}%)` : ''}
                        </span>
                      </label>

                      <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-all ${
                        valuable ? 'bg-orange-50 border-orange-300 text-orange-900 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={valuable}
                          onChange={(e) => setValuable(e.target.checked)}
                          className="rounded text-finish-orange focus:ring-finish-orange"
                        />
                        <span className="text-xs">
                          High-Value {systemSettings?.valuable_fee_percentage ? `(+${systemSettings.valuable_fee_percentage}%)` : ''}
                        </span>
                      </label>

                      <label className={`flex items-center gap-2 p-2.5 border rounded-lg cursor-pointer transition-all ${
                        hazardous ? 'bg-orange-50 border-orange-300 text-orange-900 font-bold' : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                      }`}>
                        <input
                          type="checkbox"
                          checked={hazardous}
                          onChange={(e) => setHazardous(e.target.checked)}
                          className="rounded text-finish-orange focus:ring-finish-orange"
                        />
                        <span className="text-xs">
                          Hazardous {systemSettings?.hazardous_fee_percentage ? `(+${systemSettings.hazardous_fee_percentage}%)` : ''}
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* DIRECT MEDIA UPLOAD COMPONENT (Requirement 3) */}
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1.5">
                      Upload package goods photo (JPEG, PNG, WEBP — max 10 MB)
                    </label>

                    {imagePreviewUrl ? (
                      <div className="relative w-full max-w-sm h-40 bg-zinc-900 rounded-xl overflow-hidden border border-zinc-300 shadow-sm group">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imagePreviewUrl}
                          alt="Package preview"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={removeUploadedImage}
                          className="absolute top-2 right-2 p-1.5 bg-black/70 hover:bg-red-600 text-white rounded-full transition-colors"
                          title="Remove image"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded text-[10px] text-white font-mono">
                          Uploaded Successfully
                        </div>
                      </div>
                    ) : (
                      <div
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                          isUploading
                            ? 'border-finish-orange bg-orange-50/50'
                            : 'border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400'
                        }`}
                      >
                        <input
                          type="file"
                          id="package-file-input"
                          accept="image/jpeg,image/jpg,image/png,image/webp"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                        <label htmlFor="package-file-input" className="cursor-pointer block">
                          <Upload className="w-8 h-8 text-finish-orange mx-auto mb-2" />
                          <p className="text-xs font-bold text-zinc-800">
                            {isUploading ? 'Uploading Image to Server...' : 'Click to select or drag and drop package photo'}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-1">
                            Supports JPEG, PNG, WEBP formats up to 10MB max
                          </p>
                        </label>
                      </div>
                    )}

                    {uploadError && (
                      <p className="mt-2 text-xs font-semibold text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{uploadError}</span>
                      </p>
                    )}
                  </div>

                  {/* Additional Cargo Instructions */}
                  <div>
                    <label className="block font-bold text-zinc-700 mb-1">Additional Cargo Notes / Instructions (Optional)</label>
                    <textarea
                      rows={2}
                      value={goodsNotes}
                      onChange={(e) => setGoodsNotes(e.target.value)}
                      placeholder="Special handling instructions or package markings..."
                      className="w-full px-3.5 py-2 bg-zinc-50 border border-zinc-300 rounded-lg text-xs"
                    />
                  </div>

                  {/* REDESIGNED PAYMENT & SUMMARY HEADER CARD */}
                  {livePriceBreakdown && (
                    <div className="p-5 bg-white border border-slate-200 border-l-4 border-l-finish-orange rounded-xl shadow-sm space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl" role="img" aria-label={receiverCountry}>
                            {calcDestinationRate?.flagEmoji || '🌍'}
                          </span>
                          <div>
                            <h4 className="text-base font-black text-slate-900 leading-tight">
                              Shipping to {receiverCountry}
                            </h4>
                            <span className="text-xs text-slate-500 font-medium">
                              Destination: {receiverCity || 'Destination Gateway'}, {receiverCountry}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Price Component */}
                      <div className="space-y-1">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Estimated price
                        </div>
                        <div className="text-3xl font-bold text-slate-900 font-mono">
                          ₦{livePriceBreakdown.totalPrice.toLocaleString()}+
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          *Estimate only. Final price confirmed after physical weight verification at our intake hub.
                        </div>
                      </div>

                      {/* Streamlined Metric Data Points: 2-column inline key-value grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-t border-b border-slate-100 text-sm">
                        <div>
                          <span className="text-xs text-slate-500 font-medium block">Billable Weight:</span>
                          <span className="text-sm font-semibold text-slate-800">
                            {livePriceBreakdown.billableWeightKg} KG
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500 font-medium block">Delivery Window:</span>
                          <span className="text-sm font-semibold text-slate-800">
                            {calcDestinationRate?.deliveryTimeDays || '3-5 Business Days'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit Error banner */}
                  {submitError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Form Controls */}
                  <div className="pt-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="px-4 py-2 bg-zinc-100 text-zinc-700 font-bold rounded-lg hover:bg-zinc-200 transition-colors flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || isUploading}
                      className="px-6 py-3 bg-finish-orange hover:bg-finish-orange-dark text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 active:scale-98 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Registering Shipment...</span>
                      ) : (
                        <>
                          <span>BOOK SHIPMENT TO {receiverCountry.toUpperCase()}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

          </form>
        )}

      </main>

      <PublicFooter />
    </div>
  )
}
