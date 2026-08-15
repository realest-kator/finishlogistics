'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Globe,
  Scale,
  Calculator,
  ArrowRight,
  CheckCircle2,
  Clock,
  RotateCcw,
  Box,
  Truck,
} from 'lucide-react'
import {
  OFFICIAL_COUNTRY_RATES,
  OfficialCountryRate,
  findOfficialCountryRate,
} from '@/lib/pricing'

interface CountryRateSelectorProps {
  initialCountry?: string
  initialWeight?: number
  onRateSelected?: (rate: OfficialCountryRate, weightKg: number) => void
  showBookButton?: boolean
  compact?: boolean
  className?: string
}

export default function CountryRateSelector({
  initialCountry = '',
  initialWeight = 1,
  onRateSelected,
  showBookButton = true,
  compact = false,
  className = '',
}: CountryRateSelectorProps) {
  const router = useRouter()
  const [ratesList, setRatesList] = useState<OfficialCountryRate[]>(OFFICIAL_COUNTRY_RATES)

  const [selectedCountryId, setSelectedCountryId] = useState<string>(() => {
    if (!initialCountry) return ''
    const match = findOfficialCountryRate(initialCountry)
    return match ? match.id : ''
  })

  const [weightInput, setWeightInput] = useState<string>(
    initialWeight > 0 ? initialWeight.toString() : '1'
  )
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg')

  // Fetch dynamic destination countries list from /api/rates on mount
  useEffect(() => {
    let isMounted = true
    async function loadDynamicRates() {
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
          setRatesList(mapped)
        }
      } catch (err) {
        console.warn('Could not load live rates, using fallback catalog:', err)
      }
    }
    loadDynamicRates()
    return () => {
      isMounted = false
    }
  }, [])

  // Sync initialCountry if prop changes
  useEffect(() => {
    if (initialCountry) {
      const match = findOfficialCountryRate(initialCountry, ratesList)
      if (match) {
        setSelectedCountryId(match.id)
      }
    }
  }, [initialCountry, ratesList])

  // Derive active country item from list
  const selectedCountry = useMemo(() => {
    return ratesList.find((c) => c.id === selectedCountryId) || null
  }, [ratesList, selectedCountryId])

  const highestPriceCountry = useMemo(() => {
    if (!ratesList || ratesList.length === 0) return null
    return ratesList.reduce((prev, current) =>
      Number(current.ratePerKg || 0) > Number(prev.ratePerKg || 0) ? current : prev
    )
  }, [ratesList])

  // Derive weight in KG
  const numericWeight = useMemo(() => {
    const val = parseFloat(weightInput)
    if (isNaN(val) || val <= 0) return 0
    if (weightUnit === 'lb') {
      return Math.round((val * 0.45359237) * 100) / 100
    }
    return Math.round(val * 100) / 100
  }, [weightInput, weightUnit])

  const calculatedPrice = useMemo(() => {
    if (!selectedCountry) return 0
    const weightKg = numericWeight > 0 ? numericWeight : 1
    return Math.round(selectedCountry.ratePerKg * weightKg)
  }, [selectedCountry, numericWeight])

  // Trigger callback if provided
  useEffect(() => {
    if (onRateSelected && selectedCountry) {
      onRateSelected(selectedCountry, numericWeight)
    }
  }, [selectedCountry, numericWeight, onRateSelected])

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountryId(e.target.value)
  }

  const handleQuickWeight = (kg: number) => {
    if (weightUnit === 'lb') {
      setWeightInput((Math.round(kg * 2.20462 * 10) / 10).toString())
    } else {
      setWeightInput(kg.toString())
    }
  }

  const handleReset = () => {
    setSelectedCountryId('')
    setWeightInput('1')
    setWeightUnit('kg')
  }

  const handleProceedBooking = () => {
    if (!selectedCountry) return
    const params = new URLSearchParams({
      country: selectedCountry.country,
      weight: numericWeight.toString(),
    })
    router.push(`/shipments/new?${params.toString()}`)
  }

  return (
    <div
      id="customer-country-rate-calculator"
      className={`bg-white border border-zinc-200/80 rounded-2xl shadow-xl overflow-hidden ${className}`}
    >
      {/* Header Bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-finish-orange/20 text-finish-orange rounded-xl border border-finish-orange/30">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold tracking-tight text-white flex items-center gap-2">
              <span>Destination & Weight Selection</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Select destination country and enter shipment weight to calculate rates and queue your package for intake verification
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-semibold text-zinc-400 hover:text-white flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-zinc-800"
          title="Reset Selector"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* Input Controls */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Destination Country Selection */}
          <div className="md:col-span-7 space-y-2">
            <label
              htmlFor="destination-country-select"
              className="block text-xs font-bold text-zinc-800 uppercase tracking-wider flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-finish-orange" />
                <span>Destination Country</span>
              </span>
              {selectedCountry && (
                <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approved Destination</span>
                </span>
              )}
            </label>

            <div className="relative">
              <select
                id="destination-country-select"
                value={selectedCountryId}
                onChange={handleCountryChange}
                className={`w-full appearance-none pl-4 pr-10 py-3.5 bg-zinc-50 border rounded-xl text-sm font-semibold transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange ${
                  selectedCountry
                    ? 'border-finish-orange/60 text-zinc-900 bg-orange-50/20'
                    : 'border-zinc-300 text-zinc-500'
                }`}
              >
                <option value="" disabled>
                  -- Select Destination Country from Approved List --
                </option>
                {ratesList.map((rate) => {
                  const isHighest = highestPriceCountry && rate.id === highestPriceCountry.id
                  return (
                    <option key={rate.id} value={rate.id} className="text-zinc-900 font-medium py-1.5">
                      {rate.flagEmoji} {rate.country} ({rate.region}){isHighest ? ' ★ (Highest Rate)' : ''}
                    </option>
                  )
                })}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-zinc-500">
                <Globe className="w-4 h-4" />
              </div>
            </div>

            {/* Quick Country Selection Pills (NO PRICES) */}
            <div className="pt-1">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1.5">
                <span>Frequent Destinations:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ratesList.slice(0, 8).map((item) => {
                  const isActive = selectedCountryId === item.id
                  const isHighest = highestPriceCountry && item.id === highestPriceCountry.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedCountryId(item.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-finish-orange text-white shadow-sm'
                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                      }`}
                    >
                      <span>{item.flagEmoji}</span>
                      <span>{item.country}</span>
                      {isHighest && (
                        <span className="bg-amber-400 text-black text-[9px] font-black uppercase px-1.5 py-0.2 rounded">
                          Highest Rate
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Package Weight Input */}
          <div className="md:col-span-5 space-y-2">
            <label
              htmlFor="package-weight-input"
              className="block text-xs font-bold text-zinc-800 uppercase tracking-wider flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-finish-orange" />
                <span>Package Weight</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-500">
                {numericWeight > 0 ? `${numericWeight} kg billable weight` : '0 kg'}
              </span>
            </label>

            <div className="flex rounded-xl shadow-sm">
              <div className="relative flex-1">
                <input
                  id="package-weight-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="1000"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="Enter weight"
                  className="w-full pl-4 pr-3 py-3 bg-zinc-50 border border-r-0 border-zinc-300 rounded-l-xl text-sm font-bold text-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-finish-orange focus:border-finish-orange"
                />
              </div>
              <div className="inline-flex rounded-r-xl border border-zinc-300 bg-zinc-100 p-1">
                <button
                  type="button"
                  onClick={() => setWeightUnit('kg')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    weightUnit === 'kg'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  KG
                </button>
                <button
                  type="button"
                  onClick={() => setWeightUnit('lb')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    weightUnit === 'lb'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  LBS
                </button>
              </div>
            </div>

            {/* Quick Weight Selectors */}
            <div className="pt-1">
              <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1.5">
                <span>Quick Weight (KG):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 5, 10, 20, 50].map((kg) => (
                  <button
                    key={kg}
                    type="button"
                    onClick={() => handleQuickWeight(kg)}
                    className="px-2.5 py-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold rounded-lg transition-all"
                  >
                    {kg} kg
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Selection Summary (NO PRICE DISPLAY) */}
        {/* Selection Summary Header Card */}
        {selectedCountry ? (
          <div
            id="rate-calculation-result-card"
            className="p-5 bg-white border border-slate-200 border-l-4 border-l-finish-orange rounded-xl shadow-sm space-y-4"
          >
            {/* Header: Destination & Flag */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl" role="img" aria-label={selectedCountry.country}>
                  {selectedCountry.flagEmoji}
                </span>
                <div>
                  <h4 className="text-base font-black text-slate-900 leading-tight">
                    {selectedCountry.country} Express Air Cargo
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    Region: {selectedCountry.region}
                  </span>
                </div>
              </div>
            </div>

            {/* Price Component */}
            <div className="space-y-1">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Estimated Charge
              </div>
              <div className="text-3xl font-bold text-slate-900 font-mono">
                {calculatedPrice > 0 ? `₦${calculatedPrice.toLocaleString()}` : 'Calculating...'}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                *Final billable charge verified at logistics hub
              </div>
            </div>

            {/* Streamlined Metric Data Points: 2-column inline key-value grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-t border-b border-slate-100 text-sm">
              <div>
                <span className="text-xs text-slate-500 font-medium block">Billable Weight:</span>
                <span className="text-sm font-semibold text-slate-800">
                  {numericWeight > 0 ? numericWeight : 1} KG
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 font-medium block">Delivery Window:</span>
                <span className="text-sm font-semibold text-slate-800">
                  {selectedCountry.deliveryTimeDays || '3-5 Business Days'}
                </span>
              </div>
            </div>

            {/* Action CTA */}
            {showBookButton && (
              <div className="pt-1 flex justify-end">
                <button
                  type="button"
                  id="proceed-to-shipment-booking-btn"
                  onClick={handleProceedBooking}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-finish-orange hover:bg-finish-orange-dark text-white font-bold text-sm uppercase tracking-wider rounded-xl shadow-md shadow-orange-500/20 transition-all hover:gap-3 active:scale-98"
                >
                  <span>BOOK SHIPMENT TO {selectedCountry.country.toUpperCase()}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-3 bg-slate-50/50">
            <Globe className="w-10 h-10 text-slate-300 mx-auto" />
            <div>
              <h4 className="text-sm font-bold text-slate-700">
                Select destination country and enter shipment weight to calculate rates and queue your package for intake verification
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Our operations hub will process your shipment declaration for physical scale intake verification.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
