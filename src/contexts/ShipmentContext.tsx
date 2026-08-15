'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Consignment, CreateConsignmentInput, UpdateConsignmentInput } from '@/lib/types'

interface ShipmentContextType {
  shipments: Consignment[]
  loading: boolean
  error: string | null
  refreshShipments: () => Promise<void>
  getShipment: (trackingNumber: string) => Promise<Consignment | null>
  createShipment: (input: CreateConsignmentInput) => Promise<Consignment>
  updateShipment: (trackingNumber: string, input: UpdateConsignmentInput) => Promise<Consignment | null>
  deleteShipment: (trackingNumber: string) => Promise<boolean>
}

const ShipmentContext = createContext<ShipmentContextType | undefined>(undefined)

export function ShipmentProvider({ children }: { children: React.ReactNode }) {
  const [shipments, setShipments] = useState<Consignment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshShipments = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch(`/api/shipments?t=${Date.now()}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Failed to load shipments')
      setShipments(json.data)
      setError(null)
    } catch (err: any) {
      setError('Failed to load shipments')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  const getShipment = useCallback(async (trackingNumber: string) => {
    try {
      const res = await fetch(`/api/shipments/${trackingNumber}?t=${Date.now()}`)
      if (!res.ok) return null
      const json = await res.json()
      return json.data as Consignment
    } catch (err) {
      console.error('Failed to get shipment:', err)
      return null
    }
  }, [])

  const createShipment = useCallback(async (input: CreateConsignmentInput): Promise<Consignment> => {
    const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
    const randDigits = (n: number) => Array.from({ length: n }, () => rand(0, 9)).join('')
    const randAlpha = (n: number) => Array.from({ length: n }, () => String.fromCharCode(65 + rand(0, 25))).join('')

    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    let trackingNumber: string
    switch (input.division) {
      case 'express_linehaul':
        // Express Line-Haul: FL-YYYYMMDD-5DIGITS
        trackingNumber = `FL-${dateStr}-${randDigits(5)}`
        break
      case 'standard_freight':
        // Standard International Freight: FL-FRT-8DIGITS
        trackingNumber = `FL-FRT-${randDigits(8)}`
        break
      case 'regional_economy':
        // Regional Economy Parcel: FL-ECO-8DIGITS
        trackingNumber = `FL-ECO-${randDigits(8)}`
        break
      default:
        trackingNumber = `FL-${dateStr}-${randDigits(5)}`
        break
    }

    const res = await fetch('/api/shipments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input, trackingNumber }),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Failed to create shipment')
    await refreshShipments()
    return json.data as Consignment
  }, [refreshShipments])

  const updateShipment = useCallback(async (trackingNumber: string, input: UpdateConsignmentInput) => {
    const res = await fetch(`/api/shipments/${trackingNumber}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    })
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Failed to update shipment')
    await refreshShipments()
    return json.data as Consignment
  }, [refreshShipments])

  const deleteShipment = useCallback(async (trackingNumber: string) => {
    const res = await fetch(`/api/shipments/${trackingNumber}`, {
      method: 'DELETE',
    })
    if (!res.ok) return false
    await refreshShipments()
    return true
  }, [refreshShipments])

  useEffect(() => {
    refreshShipments()
  }, [refreshShipments])

  return (
    <ShipmentContext.Provider value={{
      shipments,
      loading,
      error,
      refreshShipments,
      getShipment,
      createShipment,
      updateShipment,
      deleteShipment
    }}>
      {children}
    </ShipmentContext.Provider>
  )
}

export function useShipments() {
  const context = useContext(ShipmentContext)
  if (!context) {
    throw new Error('useShipments must be used within a ShipmentProvider')
  }
  return context
}