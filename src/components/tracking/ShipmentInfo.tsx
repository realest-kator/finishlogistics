'use client'

import React from 'react'
import { twMerge } from 'tailwind-merge'
import { MapPin, Mail, Phone, Package, Scale, Box, AlertTriangle } from 'lucide-react'
import { formatDate, formatWeight, formatDimensions, getInitials } from '@/lib/utils'
import type { Consignment } from '@/lib/types'

interface ShipmentInfoProps {
  consignment: Consignment
}

function InfoCard({ icon: Icon, title, children, className }: { icon: React.ElementType; title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={twMerge('bg-white rounded-xl border border-logistics-slate-200 p-5', className)}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-logistics-navy-50 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-logistics-navy-600" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-xs font-semibold text-logistics-slate-500 uppercase tracking-wider mb-2">{title}</h3>
          <div>{children}</div>
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-1 border-b border-logistics-slate-100 last:border-0">
      <span className="text-sm text-logistics-slate-500">{label}</span>
      <span className="text-sm font-medium text-logistics-slate-900 text-right max-w-[60%] truncate">{value}</span>
    </div>
  )
}

export function ShipmentInfo({ consignment }: ShipmentInfoProps) {
  const { sender, receiver, package: pkg } = consignment

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <InfoCard icon={MapPin} title="Sender" className="sm:col-span-2 lg:col-span-1">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-logistics-navy-100 flex items-center justify-center text-logistics-navy-700 font-medium">
            {getInitials(sender.name)}
          </div>
          <div>
            <p className="font-medium text-logistics-slate-900">{sender.name}</p>
            <p className="text-xs text-logistics-slate-500">
              {sender.city}
              {sender.state ? `, ${sender.state}` : ''}
              {sender.postalCode ? ` ${sender.postalCode}` : ''}
              , {sender.country}
            </p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <DetailRow label="Address" value={sender.address} />
          <DetailRow label="Email" value={sender.email} />
          <DetailRow label="Phone" value={sender.phone} />
        </div>
      </InfoCard>

      <InfoCard icon={MapPin} title="Receiver" className="sm:col-span-2 lg:col-span-1">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-logistics-accent-100 flex items-center justify-center text-logistics-accent-700 font-medium">
            {getInitials(receiver.name)}
          </div>
          <div>
            <p className="font-medium text-logistics-slate-900">{receiver.name}</p>
            <p className="text-xs text-logistics-slate-500">
              {receiver.city}
              {receiver.state ? `, ${receiver.state}` : ''}
              {receiver.postalCode ? ` ${receiver.postalCode}` : ''}
              , {receiver.country}
            </p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          <DetailRow label="Address" value={receiver.address} />
          <DetailRow label="Email" value={receiver.email} />
          <DetailRow label="Phone" value={receiver.phone} />
        </div>
      </InfoCard>

      <InfoCard icon={Package} title="Package Details">
        <div className="space-y-2 text-sm">
          <DetailRow label="Description" value={pkg.description} />
          <DetailRow label="Weight" value={formatWeight(pkg.weight)} />
          <DetailRow label="Dimensions" value={formatDimensions(pkg.dimensions)} />
          <DetailRow
            label="Fragile"
            value={pkg.fragile ? 'Yes - Handle with Care' : 'No'}
          />
          <DetailRow label="Declared Value" value={`$${pkg.value.toLocaleString()}`} />
        </div>
      </InfoCard>

      <InfoCard icon={AlertTriangle} title="Special Handling" className="bg-logistics-warning-50 border-logistics-warning-200">
        <div className="space-y-2 text-sm">
          {pkg.fragile && (
            <div className="flex items-center gap-2 text-logistics-warning-800 bg-logistics-warning-100 px-3 py-2 rounded-lg">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>Fragile - Requires careful handling</span>
            </div>
          )}
          {pkg.value > 5000 && (
            <div className="flex items-center gap-2 text-logistics-warning-800 bg-logistics-warning-100 px-3 py-2 rounded-lg">
              <Scale className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>High value - Signature required</span>
            </div>
          )}
          {!pkg.fragile && pkg.value <= 5000 && (
            <p className="text-logistics-slate-500">No special handling requirements</p>
          )}
        </div>
      </InfoCard>

      <InfoCard icon={Box} title="Tracking Info">
        <div className="space-y-2 text-sm">
          <DetailRow label="Tracking #" value={consignment.trackingNumber} />
          <DetailRow label="Created" value={formatDate(consignment.createdAt, 'display')} />
          <DetailRow label="Last Updated" value={formatDate(consignment.updatedAt, 'display')} />
          <DetailRow label="Current Location" value={consignment.currentLocation} />
        </div>
      </InfoCard>
    </div>
  )
}