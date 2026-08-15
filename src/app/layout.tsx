import type { Metadata } from 'next'
import './globals.css'
import { ShipmentProvider } from '@/contexts/ShipmentContext'
import { AuthProvider } from '@/contexts/AuthContext'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    default: 'Finish Logistics - Global Goods Shipping',
    template: '%s | Finish Logistics',
  },
  description:
    'Track your Finish Logistics shipments in real time. Fast, reliable global goods shipping, instant updates on parcel location, estimated delivery, and customs clearance status worldwide.',
  keywords: ['Finish Logistics', 'shipping', 'tracking', 'logistics', 'courier', 'global goods shipping', 'express delivery', 'parcel tracking'],
  authors: [{ name: 'Finish Logistics' }],
  openGraph: {
    title: 'Finish Logistics - Global Goods Shipping',
    description: 'Track your Finish Logistics shipments in real time.',
    type: 'website',
    locale: 'en_US',
  },
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <AuthProvider>
          <ShipmentProvider>
            {children}
          </ShipmentProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
