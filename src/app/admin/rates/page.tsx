'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  Banknote,
  Plus,
  Search,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  Globe,
  Clock,
  RotateCcw,
  Sliders,
  Check,
  X,
  ArrowUpDown,
  Calculator,
} from 'lucide-react'
import type { ShippingRate, CreateShippingRateInput, UpdateShippingRateInput } from '@/lib/types'

const REGIONS = [
  'ALL',
  'North America',
  'United Kingdom',
  'Western Europe',
  'Central Europe',
  'Northern Europe',
  'Southern Europe',
  'International',
]

export default function AdminRatesPage() {
  const [rates, setRates] = useState<ShippingRate[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  // Filters & Search
  const [search, setSearch] = useState('')
  const [selectedRegion, setSelectedRegion] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL')
  const [sortBy, setSortBy] = useState<'country' | 'price' | 'updated'>('country')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // Modals & Inline Edits
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create')
  const [currentRate, setCurrentRate] = useState<ShippingRate | null>(null)
  const [formData, setFormData] = useState<CreateShippingRateInput>({
    country_name: '',
    price_per_kg: 15000,
    currency: 'NGN',
    flag_emoji: '🌍',
    delivery_time_days: '3-5 Business Days',
    region: 'Western Europe',
    is_active: true,
  })

  // Quick inline edit state
  const [inlineEditingId, setInlineEditingId] = useState<string | null>(null)
  const [inlinePrice, setInlinePrice] = useState<number>(0)

  // Reset confirmation state
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  // Fetch rates
  const fetchRates = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await fetch('/api/admin/rates')
      const data = await res.json()

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load shipping rates')
      }

      setRates(data.rates || [])
    } catch (err: any) {
      console.error('Error fetching rates:', err)
      setError(err.message || 'Could not fetch shipping rates')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRates()
  }, [])

  const showNotification = (msg: string) => {
    setSuccessMessage(msg)
    setTimeout(() => {
      setSuccessMessage(null)
    }, 4000)
  }

  // Filtered and Sorted rates
  const filteredRates = useMemo(() => {
    return rates
      .filter((rate) => {
        // Search
        const matchSearch =
          !search.trim() ||
          rate.country_name.toLowerCase().includes(search.toLowerCase()) ||
          rate.region?.toLowerCase().includes(search.toLowerCase()) ||
          rate.id.toLowerCase().includes(search.toLowerCase())

        // Region
        const matchRegion =
          selectedRegion === 'ALL' ||
          rate.region?.toLowerCase() === selectedRegion.toLowerCase()

        // Status
        const matchStatus =
          statusFilter === 'ALL' ||
          (statusFilter === 'ACTIVE' && rate.is_active) ||
          (statusFilter === 'INACTIVE' && !rate.is_active)

        return matchSearch && matchRegion && matchStatus
      })
      .sort((a, b) => {
        let comp = 0
        if (sortBy === 'country') {
          comp = a.country_name.localeCompare(b.country_name)
        } else if (sortBy === 'price') {
          comp = a.price_per_kg - b.price_per_kg
        } else if (sortBy === 'updated') {
          comp = new Date(a.updated_at || 0).getTime() - new Date(b.updated_at || 0).getTime()
        }
        return sortOrder === 'asc' ? comp : -comp
      })
  }, [rates, search, selectedRegion, statusFilter, sortBy, sortOrder])

  // Summary Metrics
  const metrics = useMemo(() => {
    const total = rates.length
    const active = rates.filter((r) => r.is_active).length
    const prices = rates.filter((r) => r.is_active).map((r) => r.price_per_kg)
    const avgPrice = prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0
    const minPrice = prices.length ? Math.min(...prices) : 0
    const maxPrice = prices.length ? Math.max(...prices) : 0

    return { total, active, avgPrice, minPrice, maxPrice }
  }, [rates])

  const highestPriceCountry = useMemo(() => {
    if (!rates || rates.length === 0) return null
    return rates.reduce((prev, current) =>
      Number(current.price_per_kg || 0) > Number(prev.price_per_kg || 0) ? current : prev
    )
  }, [rates])

  const lowestPriceCountry = useMemo(() => {
    if (!rates || rates.length === 0) return null
    return rates.reduce((prev, current) =>
      Number(current.price_per_kg || 0) < Number(prev.price_per_kg || 0) ? current : prev
    )
  }, [rates])

  // Open Create Modal
  const handleOpenCreate = () => {
    setModalMode('create')
    setCurrentRate(null)
    setFormData({
      country_name: '',
      price_per_kg: 16000,
      currency: 'NGN',
      flag_emoji: '🌍',
      delivery_time_days: '3-5 Business Days',
      region: 'Western Europe',
      is_active: true,
    })
    setIsModalOpen(true)
  }

  // Open Edit Modal
  const handleOpenEdit = (rate: ShippingRate) => {
    setModalMode('edit')
    setCurrentRate(rate)
    setFormData({
      country_name: rate.country_name,
      price_per_kg: rate.price_per_kg,
      currency: rate.currency || 'NGN',
      flag_emoji: rate.flag_emoji || '🌍',
      delivery_time_days: rate.delivery_time_days || '3-5 Business Days',
      region: rate.region || 'Western Europe',
      is_active: rate.is_active,
    })
    setIsModalOpen(true)
  }

  // Submit Modal (Create or Edit)
  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setActionLoading(true)
      setError(null)

      if (modalMode === 'create') {
        const res = await fetch('/api/admin/rates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to create rate')
        }
        showNotification(`Country rate for '${formData.country_name}' added successfully!`)
      } else if (modalMode === 'edit' && currentRate) {
        const res = await fetch('/api/admin/rates', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: currentRate.id,
            ...formData,
          }),
        })
        const data = await res.json()
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Failed to update rate')
        }
        showNotification(`Rate for '${currentRate.country_name}' updated successfully!`)
      }

      setIsModalOpen(false)
      await fetchRates()
    } catch (err: any) {
      console.error('Error saving rate:', err)
      setError(err.message || 'Operation failed')
    } finally {
      setActionLoading(false)
    }
  }

  // Toggle Active/Inactive Status
  const handleToggleStatus = async (rate: ShippingRate) => {
    try {
      setError(null)
      const res = await fetch('/api/admin/rates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: rate.id,
          is_active: !rate.is_active,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to toggle status')
      }

      // Optimistic local update
      setRates((prev) =>
        prev.map((r) => (r.id === rate.id ? { ...r, is_active: !r.is_active } : r))
      )
      showNotification(`${rate.country_name} rate is now ${!rate.is_active ? 'Active' : 'Disabled'}.`)
    } catch (err: any) {
      console.error('Error toggling status:', err)
      setError(err.message || 'Failed to change status')
      fetchRates()
    }
  }

  // Inline Price Edit Save
  const handleSaveInlinePrice = async (rate: ShippingRate) => {
    if (inlinePrice <= 0 || isNaN(inlinePrice)) {
      setError('Price per KG must be a positive number')
      return
    }

    try {
      setError(null)
      const res = await fetch('/api/admin/rates', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: rate.id,
          price_per_kg: inlinePrice,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update price')
      }

      setRates((prev) =>
        prev.map((r) => (r.id === rate.id ? { ...r, price_per_kg: inlinePrice } : r))
      )
      setInlineEditingId(null)
      showNotification(`Updated ${rate.country_name} price to ₦${inlinePrice.toLocaleString()} / KG`)
    } catch (err: any) {
      console.error('Error saving inline price:', err)
      setError(err.message || 'Failed to update price')
    }
  }

  // Reset to Defaults
  const handleResetDefaults = async () => {
    try {
      setActionLoading(true)
      setError(null)
      const res = await fetch('/api/admin/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_defaults' }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset rates')
      }

      setIsResetConfirmOpen(false)
      showNotification('Successfully reset all rates to official Finish Logistics customer pricing!')
      await fetchRates()
    } catch (err: any) {
      console.error('Error resetting rates:', err)
      setError(err.message || 'Failed to reset rates')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* ─── PAGE HEADER ─── */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-orange-100 text-finish-orange rounded-lg">
              <Banknote className="w-5 h-5" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Customer Shipping Rates &amp; Pricing
            </h1>
          </div>
          <p className="text-slate-500 text-xs sm:text-sm max-w-2xl">
            Manage public Finish Logistics price per kilogram charged to customers across all destinations. Rates dynamically update the customer rate calculator and booking forms in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            title="Reset to 16 default approved country rates"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            onClick={fetchRates}
            className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            title="Refresh list"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            id="admin-add-country-rate-btn"
            className="flex items-center gap-2 px-4 py-2 bg-finish-orange hover:bg-finish-orange-dark text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Destination Rate</span>
          </button>
        </div>
      </div>

      {/* ─── TOAST / NOTIFICATION ─── */}
      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage(null)}
            className="text-emerald-600 hover:text-emerald-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-center justify-between shadow-sm animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 text-sm font-medium">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-600 hover:text-rose-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ─── METRIC CARDS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Routes</span>
            <Globe className="w-4 h-4 text-finish-orange" />
          </div>
          <div className="text-2xl font-black text-slate-900">{metrics.total}</div>
          <div className="text-[11px] text-slate-500 mt-1">Configured destination countries</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Routes</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{metrics.active}</div>
          <div className="text-[11px] text-slate-500 mt-1">Available for public booking</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Customer Rate</span>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₦{metrics.avgPrice.toLocaleString()} <span className="text-xs font-normal text-slate-500">/ KG</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Mean international tariff</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Price Spread</span>
            <Sliders className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg font-black text-slate-900">
            ₦{metrics.minPrice.toLocaleString()} - ₦{metrics.maxPrice.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Min ({lowestPriceCountry?.country_name || 'Min'}) to Max ({highestPriceCountry?.country_name || 'Max'}) rates
          </div>
        </div>
      </div>

      {/* ─── FILTERS & SEARCH CONTROLS ─── */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search country or region..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-finish-orange focus:border-finish-orange outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Region & Status Selectors */}
        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
          {/* Region Dropdown */}
          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-xs font-medium text-slate-700 bg-white focus:ring-2 focus:ring-finish-orange outline-none"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r === 'ALL' ? 'All Regions' : r}
              </option>
            ))}
          </select>

          {/* Status Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
            {(['ALL', 'ACTIVE', 'INACTIVE'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {status === 'ALL' ? 'All' : status === 'ACTIVE' ? 'Active' : 'Disabled'}
              </button>
            ))}
          </div>

          {/* Sort Order */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => {
                if (sortBy === 'price') {
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                } else {
                  setSortBy('price')
                  setSortOrder('asc')
                }
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center gap-1 ${
                sortBy === 'price' ? 'bg-white text-finish-orange shadow-sm' : 'text-slate-600'
              }`}
            >
              <ArrowUpDown className="w-3 h-3" />
              <span>Price</span>
            </button>
            <button
              onClick={() => {
                if (sortBy === 'country') {
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                } else {
                  setSortBy('country')
                  setSortOrder('asc')
                }
              }}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                sortBy === 'country' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              A-Z
            </button>
          </div>
        </div>
      </div>

      {/* ─── RATES TABLE ─── */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Destination Country</th>
                <th className="py-3.5 px-4">Region</th>
                <th className="py-3.5 px-4">Est. Delivery</th>
                <th className="py-3.5 px-4 text-right">Customer Price / KG</th>
                <th className="py-3.5 px-4 text-center">Quick Calculator</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-finish-orange" />
                    <span>Loading database shipping rates...</span>
                  </td>
                </tr>
              )}

              {!loading && filteredRates.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <Globe className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold">No destination shipping rates found.</p>
                    <p className="text-slate-400 text-xs mt-1">Try modifying your filters or add a new country rate.</p>
                  </td>
                </tr>
              )}

              {!loading &&
                filteredRates.map((rate) => {
                  const isEditingInline = inlineEditingId === rate.id

                  return (
                    <tr
                      key={rate.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        !rate.is_active ? 'opacity-60 bg-slate-50/40' : ''
                      }`}
                    >
                      {/* Country & Flag */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl select-none" role="img" aria-label={rate.country_name}>
                            {rate.flag_emoji || '🌍'}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                              <span>{rate.country_name}</span>
                              {highestPriceCountry && rate.id === highestPriceCountry.id && (
                                <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1">
                                  Highest Rate
                                </span>
                              )}
                              {lowestPriceCountry && rate.id === lowestPriceCountry.id && (
                                <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-black uppercase px-1.5 py-0.5 rounded flex items-center gap-1">
                                  Lowest Rate
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">ID: {rate.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Region */}
                      <td className="py-3.5 px-4">
                        <span className="inline-block bg-slate-100 text-slate-700 text-[11px] font-semibold px-2.5 py-1 rounded-md">
                          {rate.region || 'International'}
                        </span>
                      </td>

                      {/* Estimated Delivery */}
                      <td className="py-3.5 px-4 text-slate-600">
                        <div className="flex items-center gap-1 text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{rate.delivery_time_days || '3-5 Business Days'}</span>
                        </div>
                      </td>

                      {/* Price Per KG */}
                      <td className="py-3.5 px-4 text-right">
                        {isEditingInline ? (
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-xs font-bold text-slate-500">₦</span>
                            <input
                              type="number"
                              value={inlinePrice}
                              onChange={(e) => setInlinePrice(Number(e.target.value))}
                              className="w-24 px-2 py-1 border border-finish-orange rounded text-right font-black text-xs outline-none focus:ring-1 focus:ring-finish-orange"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveInlinePrice(rate)}
                              className="p-1 bg-emerald-500 text-white rounded hover:bg-emerald-600"
                              title="Save"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setInlineEditingId(null)}
                              className="p-1 bg-slate-200 text-slate-600 rounded hover:bg-slate-300"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2 group">
                            <div className="text-right">
                              <div className="font-black text-slate-900 text-sm">
                                ₦{rate.price_per_kg.toLocaleString()}
                              </div>
                              <span className="text-[10px] text-slate-400 font-semibold uppercase">
                                PER KG ({rate.currency || 'NGN'})
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setInlineEditingId(rate.id)
                                setInlinePrice(rate.price_per_kg)
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-finish-orange rounded hover:bg-slate-100 transition-opacity"
                              title="Quick edit price"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Quick Calculator Preview */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1.5 text-[10px] font-mono bg-orange-50 text-orange-950 px-2 py-1 rounded border border-orange-200/60">
                          <Calculator className="w-3 h-3 text-finish-orange" />
                          <span>5kg = ₦{(rate.price_per_kg * 5).toLocaleString()}</span>
                        </div>
                      </td>

                      {/* Active Status */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => handleToggleStatus(rate)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                            rate.is_active
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                          }`}
                          title="Click to toggle active status"
                        >
                          {rate.is_active ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3" />
                              <span>Disabled</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(rate)}
                            className="p-1.5 text-slate-600 hover:text-finish-orange hover:bg-orange-50 rounded-lg transition-colors"
                            title="Edit full rate details"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(rate)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title={rate.is_active ? 'Deactivate rate' : 'Activate rate'}
                          >
                            {rate.is_active ? <XCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Showing <strong className="text-slate-800">{filteredRates.length}</strong> of{' '}
            <strong className="text-slate-800">{rates.length}</strong> destinations
          </span>
          <span className="text-[11px] text-slate-400">
            Database table: <code className="bg-slate-200 px-1.5 py-0.5 rounded font-mono">shipping_rates</code>
          </span>
        </div>
      </div>

      {/* ─── CREATE / EDIT MODAL ─── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-100 text-finish-orange rounded-lg">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {modalMode === 'create' ? 'Add Destination Rate' : `Edit Rate: ${formData.country_name}`}
                  </h3>
                  <p className="text-xs text-slate-500">Configure customer shipping rate per kilogram</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="mt-4 space-y-4">
              {/* Country Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Country Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.country_name}
                  onChange={(e) => setFormData({ ...formData, country_name: e.target.value })}
                  placeholder="e.g. United States, Germany, Japan"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-finish-orange outline-none"
                  disabled={modalMode === 'edit'}
                />
              </div>

              {/* Price Per KG & Currency */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Price Per KG (₦) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formData.price_per_kg}
                    onChange={(e) => setFormData({ ...formData, price_per_kg: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:ring-2 focus:ring-finish-orange outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Currency
                  </label>
                  <select
                    value={formData.currency || 'NGN'}
                    onChange={(e) => setFormData({ ...formData, currency: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-finish-orange outline-none"
                  >
                    <option value="NGN">NGN (₦ - Nigerian Naira)</option>
                    <option value="USD">USD ($ - US Dollar)</option>
                  </select>
                </div>
              </div>

              {/* Flag Emoji & Region */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Flag Emoji
                  </label>
                  <input
                    type="text"
                    value={formData.flag_emoji}
                    onChange={(e) => setFormData({ ...formData, flag_emoji: e.target.value })}
                    placeholder="e.g. 🇺🇸 or 🇬🇧"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-finish-orange outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Region
                  </label>
                  <select
                    value={formData.region}
                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-finish-orange outline-none"
                  >
                    {REGIONS.filter((r) => r !== 'ALL').map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Delivery Time */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Estimated Delivery Timeline
                </label>
                <input
                  type="text"
                  value={formData.delivery_time_days}
                  onChange={(e) => setFormData({ ...formData, delivery_time_days: e.target.value })}
                  placeholder="e.g. 3-5 Business Days"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-finish-orange outline-none"
                />
              </div>

              {/* Is Active Status */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="modal-is-active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-finish-orange rounded focus:ring-finish-orange"
                />
                <label htmlFor="modal-is-active" className="text-xs font-semibold text-slate-700 cursor-pointer">
                  Publish rate as active (visible on customer booking page)
                </label>
              </div>

              {/* Live Preview Card */}
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-finish-orange">
                  <span>Customer Pricing Preview</span>
                  <span>{formData.flag_emoji} {formData.country_name || 'Destination'}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-white p-2 rounded border border-orange-200">
                    <div className="text-[10px] text-slate-500">1 KG</div>
                    <div className="font-mono font-bold text-slate-900">₦{(formData.price_per_kg || 0).toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-2 rounded border border-orange-200">
                    <div className="text-[10px] text-slate-500">5 KG</div>
                    <div className="font-mono font-bold text-slate-900">₦{((formData.price_per_kg || 0) * 5).toLocaleString()}</div>
                  </div>
                  <div className="bg-white p-2 rounded border border-orange-200">
                    <div className="text-[10px] text-slate-500">10 KG</div>
                    <div className="font-mono font-bold text-slate-900">₦{((formData.price_per_kg || 0) * 10).toLocaleString()}</div>
                  </div>
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 text-xs font-bold uppercase tracking-wider text-white bg-finish-orange hover:bg-finish-orange-dark rounded-lg shadow-sm transition-all disabled:opacity-50"
                >
                  {actionLoading ? 'Saving...' : modalMode === 'create' ? 'Create Rate' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── RESET CONFIRMATION MODAL ─── */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="p-2 bg-amber-100 rounded-lg">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Reset to Default Customer Rates?</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This action will restore the database to the 16 approved official Finish Logistics customer prices (USA: ₦19,000, UK: ₦10,000, Germany: ₦14,000, Holland: ₦20,000, etc.). Any custom additions or price modifications will be re-seeded.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={actionLoading}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-sm disabled:opacity-50"
              >
                {actionLoading ? 'Resetting...' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
