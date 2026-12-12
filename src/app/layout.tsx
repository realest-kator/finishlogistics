import type { Metadata } from 'next'
import { DM_Sans, Fraunces } from 'next/font/google'
import './globals.css'
import { ShipmentProvider } from '@/contexts/ShipmentContext'
import { AuthProvider } from '@/contexts/AuthContext'

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-fraunces',
  display: 'swap',
})

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://finishlogistics.com'

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  alternates: { canonical: BASE },
  title: {
    default: 'Finish Logistics — International Air Freight & Express Shipping',
    template: '%s | Finish Logistics',
  },
  description:
    'Ship parcels, commercial cargo and documents from Nigeria to the UK, USA, Canada, Germany and 20+ countries. Real-time tracking, transparent pricing, door-to-door delivery.',
  keywords: [
    'international shipping Nigeria', 'air freight Lagos', 'parcel delivery UK',
    'express courier Nigeria', 'cargo shipping USA', 'finish logistics tracking',
    'shipping to UK from Nigeria', 'DHL alternative Nigeria',
  ],
  authors: [{ name: 'Finish Logistics' }],
  openGraph: {
    title: 'Finish Logistics — International Air Freight & Express Shipping',
    description: 'Ship from Nigeria to the UK, USA, Canada, Germany and 20+ countries. Real-time tracking, transparent pricing.',
    type: 'website',
    locale: 'en_US',
    url: BASE,
    siteName: 'Finish Logistics',
    images: [{ url: '/logo.png', width: 1200, height: 630, alt: 'Finish Logistics' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Finish Logistics — International Air Freight & Express Shipping',
    description: 'Ship from Nigeria to the UK, USA, Canada, Germany and 20+ countries.',
    images: ['/logo.png'],
  },
  icons: {
    icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`}>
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
