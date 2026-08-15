'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Truck,
  ClipboardList,
} from 'lucide-react'
import { twMerge } from 'tailwind-merge'

interface SidebarProps {
  onLogout: () => void
}

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Shipments', href: '/admin', icon: Package },
  { name: 'Create Shipment', href: '/admin/shipments/new', icon: PlusCircle },
  { name: 'Tracking', href: '/admin/tracking', icon: Truck },
  { name: 'Reports', href: '/admin/reports', icon: ClipboardList },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export function Sidebar({ onLogout }: SidebarProps) {
  const rawPathname = usePathname()
  const pathname = rawPathname ?? ''
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={twMerge(
        'fixed left-0 top-0 z-40 h-full bg-white border-r border-logistics-slate-200 transition-all duration-300 flex flex-col',
        collapsed ? 'w-16' : 'w-64'
      )}
      aria-label="Main navigation"
    >
      <div className={twMerge('flex items-center justify-between h-16 px-4 border-b border-logistics-slate-200', collapsed && 'justify-center')}>
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2" aria-label="Consignment Tracker Home">
            <div className="w-8 h-8 rounded-lg bg-logistics-navy-900 flex items-center justify-center">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-logistics-slate-900">Consignment</span>
          </Link>
        )}
        {collapsed && (
          <Link href="/admin" className="p-2" aria-label="Consignment Tracker Home">
            <div className="w-8 h-8 rounded-lg bg-logistics-navy-900 flex items-center justify-center mx-auto">
              <Truck className="w-5 h-5 text-white" />
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={twMerge(
            'p-2 rounded-lg text-logistics-slate-400 hover:text-logistics-slate-600 hover:bg-logistics-slate-100 transition-colors',
            collapsed && 'mx-auto'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navigation">
        {navigation.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.name}
              href={item.href}
              className={twMerge(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-logistics-navy-50 text-logistics-navy-900'
                  : 'text-logistics-slate-600 hover:bg-logistics-slate-100 hover:text-logistics-slate-900',
                collapsed && 'justify-center'
              )}
              aria-current={isActive ? 'page' : undefined}
              title={collapsed ? item.name : undefined}
            >
              <item.icon className={twMerge('w-5 h-5 flex-shrink-0', isActive && 'text-logistics-navy-600')} aria-hidden="true" />
              {!collapsed && <span>{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-3 border-t border-logistics-slate-200">
        <button
          onClick={onLogout}
          className={twMerge(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-logistics-slate-600 hover:bg-logistics-slate-100 hover:text-logistics-slate-900 transition-colors',
            collapsed && 'justify-center'
          )}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}