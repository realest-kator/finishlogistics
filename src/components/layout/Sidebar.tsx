'use client'

import React, { useState, createContext, useContext, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Settings,
  Users,
  Truck,
  BarChart2,
} from 'lucide-react'
import { twMerge } from 'tailwind-merge'

interface SidebarContextType {
  collapsed: boolean
  toggleCollapsed: () => void
}

const SidebarContext = createContext<SidebarContextType | null>(null)

export function useSidebar() {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used within SidebarProvider')
  return context
}

interface SidebarProviderProps {
  children: React.ReactNode
}

export function SidebarProvider({ children }: SidebarProviderProps) {
  const [collapsed, setCollapsed] = useState(false)

  const toggleCollapsed = () => setCollapsed((prev) => !prev)

  return (
    <SidebarContext.Provider value={{ collapsed, toggleCollapsed }}>
      {children}
    </SidebarContext.Provider>
  )
}

interface SidebarProps {
  className?: string
}

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Shipments', href: '/admin', icon: Package },
  { name: 'Package Tracking', href: '/admin/tracking', icon: Truck },
  { name: 'Create Shipment', href: '/admin/shipments/new', icon: PlusCircle },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
]

export function Sidebar({ className }: SidebarProps) {
  const { collapsed, toggleCollapsed } = useSidebar()
  const rawPathname = usePathname()
  const pathname = rawPathname ?? ''

  return (
    <aside
      className={twMerge(
        'fixed left-0 top-0 z-40 h-full bg-white border-r border-logistics-slate-200 transition-all duration-300 ease-in-out',
        collapsed ? 'w-20' : 'w-64',
        className
      )}
      aria-label="Main navigation"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between px-4 border-b border-logistics-slate-200">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <Image
                src="/logo.png"
                alt="Finish Logistics"
                width={140}
                height={38}
                unoptimized
                className="h-8 w-auto object-contain rounded"
              />
            </Link>
          )}
          <button
            onClick={toggleCollapsed}
            className={twMerge(
              'p-2 rounded-lg text-logistics-slate-500 hover:text-logistics-slate-700 hover:bg-logistics-slate-100 transition-colors',
              collapsed && 'ml-auto'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                className={twMerge(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-logistics-navy-50 text-logistics-navy-700'
                    : 'text-logistics-slate-600 hover:bg-logistics-slate-100 hover:text-logistics-slate-900',
                  collapsed && 'justify-center'
                )}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 border-t border-logistics-slate-200">
          <Link
            href="/admin/logout"
            className={twMerge(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-logistics-slate-600 hover:bg-logistics-slate-100 hover:text-logistics-slate-900 transition-colors',
              collapsed && 'justify-center'
            )}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">Logout</span>}
          </Link>
        </div>
      </div>
    </aside>
  )
}

interface AdminLayoutProps {
  children: React.ReactNode
}

export function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen bg-logistics-slate-50">
        <Sidebar />
        <div className="transition-all duration-300 ease-in-out lg:pl-64">
          <header className="sticky top-0 z-30 h-16 bg-white border-b border-logistics-slate-200">
            <div className="flex h-full items-center justify-between px-6">
              <h1 className="text-xl font-semibold text-logistics-slate-900">
                {pathnameToTitle()}
              </h1>
              <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-logistics-slate-100 text-sm text-logistics-slate-600">
                  <span>Admin</span>
                </div>
              </div>
            </div>
          </header>
          <main className="p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  )
}

function pathnameToTitle(): string {
  if (typeof window === 'undefined') return 'Dashboard'
  const path = window.location.pathname
  if (path === '/admin') return 'Dashboard'
  if (path.startsWith('/admin/tracking')) return 'Active Package Tracking'
  if (path.startsWith('/admin/shipments/new')) return 'Create Shipment'
  if (path.startsWith('/admin/shipments/')) return 'Edit Shipment'
  if (path.startsWith('/admin/analytics')) return 'Analytics'
  if (path.startsWith('/admin/settings')) return 'Settings'
  return 'Dashboard'
}