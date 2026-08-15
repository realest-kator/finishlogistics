'use client'

import React from 'react'
import { formatDate } from '@/lib/utils'
import { SHIPMENT_STATUSES, STATUS_ORDER } from '@/lib/constants'
import { Badge } from '@/components/ui/Badge'
import { StatusBadge } from '@/components/tracking/StatusBadge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { twMerge } from 'tailwind-merge'
import { MoreVertical, Edit, Eye, Trash2, Truck, CheckCircle, AlertTriangle, Package } from 'lucide-react'
import type { Consignment } from '@/lib/types'

interface ShipmentTableProps {
  shipments: Consignment[]
  onEdit: (shipment: Consignment) => void
  onView: (shipment: Consignment) => void
  onDelete: (shipment: Consignment) => void
}

export function ShipmentTable({ shipments, onEdit, onView, onDelete }: ShipmentTableProps) {
  const [selectedShipment, setSelectedShipment] = React.useState<Consignment | null>(null)
  const [deleteConfirm, setDeleteConfirm] = React.useState<Consignment | null>(null)

  const columns = [
    { key: 'trackingNumber', header: 'Tracking #', sortable: true },
    { key: 'sender', header: 'Sender', sortable: true, render: (s: Consignment) => s.sender.name },
    { key: 'receiver', header: 'Receiver', sortable: true, render: (s: Consignment) => s.receiver.name },
    { key: 'status', header: 'Status', sortable: true },
    { key: 'currentLocation', header: 'Location', sortable: true },
    { key: 'estimatedDelivery', header: 'Est. Delivery', sortable: true },
    { key: 'actions', header: 'Actions' },
  ]

  if (shipments.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="w-12 h-12 text-logistics-slate-300 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-lg font-medium text-logistics-slate-900 mb-1">No shipments found</h3>
        <p className="text-logistics-slate-500">Get started by creating your first shipment</p>
      </div>
    )
  }

  return (
    <>
    <div className="bg-white rounded-xl border border-logistics-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-logistics-slate-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-semibold text-logistics-slate-600 uppercase tracking-wider"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-logistics-slate-200">
            {shipments.map((shipment) => (
              <tr key={shipment.id} className="hover:bg-logistics-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <code className="font-mono text-sm text-logistics-navy-700 bg-logistics-navy-50 px-2 py-1 rounded">
                    {shipment.trackingNumber}
                  </code>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-logistics-slate-900">{shipment.sender.name}</p>
                    <p className="text-sm text-logistics-slate-500">{shipment.sender.city}, {shipment.sender.country}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium text-logistics-slate-900">{shipment.receiver.name}</p>
                    <p className="text-sm text-logistics-slate-500">{shipment.receiver.city}, {shipment.receiver.country}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={shipment.status} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-logistics-slate-700 max-w-xs truncate">{shipment.currentLocation}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-logistics-slate-700">
                    {shipment.estimatedDelivery ? formatDate(shipment.estimatedDelivery, 'dateOnly') : '-'}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onView(shipment)} aria-label={`View ${shipment.trackingNumber}`}>
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => onEdit(shipment)} aria-label={`Edit ${shipment.trackingNumber}`}>
                      <Edit className="w-4 h-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeleteConfirm(shipment)} aria-label={`Delete ${shipment.trackingNumber}`} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <Modal
      isOpen={!!deleteConfirm}
      onClose={() => setDeleteConfirm(null)}
      title="Delete Shipment"
      description={`Are you sure you want to delete ${deleteConfirm?.trackingNumber}? This action cannot be undone.`}
    >
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={() => setDeleteConfirm(null)}>
          Cancel
        </Button>
        <Button variant="danger" onClick={() => { onDelete(deleteConfirm!); setDeleteConfirm(null) }}>
          Delete
        </Button>
      </div>
    </Modal>
    </>
  )
}