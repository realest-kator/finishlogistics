'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Package, PlusCircle, LogOut,
  ChevronLeft, ChevronRight, Truck, BarChart2,
  Search, Bell, User, Menu, X, Settings, Banknote,
  Image as ImageIcon
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

const NAV_ITEMS = [
  { name: 'Dashboard',       href: '/admin',               icon: LayoutDashboard, exact: true },
  { name: 'All Shipments',   href: '/admin',               icon: Package,         exact: true },
  { name: 'Create Shipment', href: '/admin/shipments/new', icon: PlusCircle,      exact: false },
  { name: 'Shipping Rates',  href: '/admin/rates',         icon: Banknote,        exact: false },
  { name: 'Media Library',   href: '/admin/media',         icon: ImageIcon,       exact: false },
  { name: 'Analytics',       href: '/admin/analytics',     icon: BarChart2,       exact: false },
  { name: 'System Settings', href: '/admin/settings',      icon: Settings,       exact: false },
]

function AdminSidebar({
  collapsed, onToggle, onLogout
}: { collapsed: boolean; onToggle: () => void; onLogout: () => void }) {
  const pathname = usePathname()

  const isActive = (href: string, exact: boolean) => {
    if (!pathname) return false
    return exact ? pathname === href : pathname.startsWith(href)
  }

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-full bg-finish-charcoal flex flex-col transition-all duration-300 ease-in-out ${collapsed ? 'w-16' : 'w-64'}`}
      aria-label="Admin navigation"
    >
      {/* Logo */}
      <div className={`flex items-center h-14 border-b border-finish-gray-dark px-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2" aria-label="Finish Logistics Admin Dashboard">
            <Image
              src="/logo.png"
              alt="Finish Logistics"
              width={120}
              height={32}
              priority
              unoptimized
              className="h-7 w-auto object-contain"
            />
            <span className="text-xs font-bold text-finish-gray-light tracking-widest uppercase">Admin</span>
          </Link>
        )}
        {collapsed && (
          <Link href="/admin" aria-label="Finish Logistics Admin">
            <Image
              src="/logo.png"
              alt="Finish Logistics"
              width={32}
              height={32}
              unoptimized
              className="h-6 w-auto object-contain"
            />
          </Link>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 rounded text-finish-gray hover:text-white hover:bg-finish-gray-dark transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href, item.exact)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium transition-all duration-150
                ${active
                  ? 'bg-finish-red text-white'
                  : 'text-finish-gray hover:bg-finish-gray-dark hover:text-white'
                } ${collapsed ? 'justify-center' : ''}`}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? item.name : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-finish-gray-dark p-2 space-y-1">
        <Link
          href="/"
          className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-finish-gray hover:bg-finish-gray-dark hover:text-white transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'View Public Site' : undefined}
        >
          <Truck className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {!collapsed && <span>Public Site</span>}
        </Link>
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-medium text-finish-gray hover:bg-finish-red hover:text-white transition-colors ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { isLoggedIn, loading, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Auth guard
  useEffect(() => {
    if (!loading && !isLoggedIn && pathname !== '/admin/login') {
      router.replace('/admin/login')
    }
  }, [loading, isLoggedIn, pathname, router])

  const handleLogout = () => {
    logout()
    router.push('/admin/login')
  }

  // Show login page without admin chrome
  if (pathname === '/admin/login') {
    return <>{children}</>
  }

  if (loading || !isLoggedIn) {
    return (
      <div className="min-h-screen bg-finish-charcoal flex items-center justify-center">
        <div className="text-center">
          <svg className="animate-spin w-8 h-8 text-finish-yellow mx-auto mb-3" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          <p className="text-finish-gray-light text-sm">Authenticating...</p>
        </div>
      </div>
    )
  }

  const pageTitle = () => {
    if (!pathname) return 'Dashboard'
    if (pathname === '/admin') return 'Dashboard'
    if (pathname === '/admin/shipments/new') return 'Create Shipment'
    if (pathname.startsWith('/admin/shipments/') && pathname.endsWith('/edit')) return 'Edit Shipment'
    if (pathname.startsWith('/admin/analytics')) return 'Analytics'
    return 'Dashboard'
  }

  return (
    <div className="min-h-screen bg-finish-gray-pale">
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} onLogout={handleLogout} />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 bg-finish-charcoal h-full flex flex-col shadow-finish-lg">
            <AdminSidebar collapsed={false} onToggle={() => setMobileOpen(false)} onLogout={handleLogout} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className={`transition-all duration-300 ${collapsed ? 'lg:pl-16' : 'lg:pl-64'}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-finish-gray-light shadow-finish flex items-center justify-between px-4 sm:px-6 gap-4">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1.5 rounded text-finish-gray hover:bg-finish-gray-pale transition-colors"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Yellow accent */}
            <div className="w-1 h-6 bg-finish-yellow rounded-full hidden sm:block" aria-hidden="true" />
            <h1 className="font-black text-base text-finish-charcoal">{pageTitle()}</h1>
          </div>

          <div className="flex items-center gap-2">
            <button className="hidden sm:flex items-center gap-2 text-xs text-finish-gray hover:text-finish-charcoal transition-colors px-3 py-1.5 border border-finish-gray-light rounded hover:border-finish-gray-mid">
              <Search className="w-3.5 h-3.5" />
              <span>Search shipments</span>
            </button>
            <button className="p-1.5 rounded text-finish-gray hover:text-finish-charcoal hover:bg-finish-gray-pale transition-colors" aria-label="Notifications">
              <Bell className="w-4.5 h-4.5" />
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-finish-gray-light">
              <div className="w-7 h-7 rounded-full bg-finish-red flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-finish-charcoal leading-none">Operations Admin</p>
                <p className="text-[10px] text-finish-gray mt-0.5">admin@finishlogistics.com</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  )
}
