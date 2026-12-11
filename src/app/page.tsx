import type { Metadata } from 'next'
import { headers } from 'next/headers'
import HomeClient from '@/components/home/HomeClient'
import { getVisitorCountry } from '@/lib/i18n'
import { siteConfig } from '@/config/site'

export const dynamic = 'force-dynamic'

const BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://finishlogistics.com'

export const metadata: Metadata = {
  title: 'International Air Freight & Express Shipping from Nigeria',
  description:
    'Ship parcels, commercial cargo and documents from Nigeria to the UK, USA, Canada, Germany and 20+ countries. Real-time tracking, transparent pricing, door-to-door delivery.',
  openGraph: {
    title: 'Finish Logistics — International Air Freight & Express Shipping',
    description: 'Ship from Nigeria to the UK, USA, Canada, Germany and 20+ countries. Real-time tracking, transparent pricing.',
    images: [{ url: '/logo.png', width: 1200, height: 630 }],
  },
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${BASE}/#organization`,
      name: 'Finish Logistics',
      url: BASE,
      logo: { '@type': 'ImageObject', url: `${BASE}/logo.png` },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: siteConfig.supportEmail,
        availableLanguage: ['English'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE}/#website`,
      url: BASE,
      name: 'Finish Logistics',
      publisher: { '@id': `${BASE}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE}/track/{tracking_number}`,
        },
        'query-input': 'required name=tracking_number',
      },
    },
  ],
}

export default function Page() {
  const headersList = headers()
  const country = getVisitorCountry(headersList)

  const acceptLanguage = headersList.get('accept-language') || ''
  let defaultLocale = 'en'
  if (acceptLanguage.includes('ko') || acceptLanguage.includes('KR')) {
    defaultLocale = 'ko'
  } else if (acceptLanguage.includes('es') || acceptLanguage.includes('ES')) {
    defaultLocale = 'es'
  } else if (acceptLanguage.includes('fr') || acceptLanguage.includes('FR')) {
    defaultLocale = 'fr'
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeClient initialCountry={country} defaultLocale={defaultLocale as any} />
    </>
  )
}
