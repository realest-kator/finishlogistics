import { headers } from 'next/headers'
import { fetchShipmentWithLogs } from '@/lib/supabase'
import { getVisitorCountry } from '@/lib/i18n'
import TrackingClient from '@/app/tracking/[id]/TrackingClient'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: {
    id: string
  }
}

export default async function TrackPage({ params }: PageProps) {
  const trackingNumber = params.id?.toUpperCase() || ''
  
  // Fetch initial shipment and status logs on the server side
  const consignment = await fetchShipmentWithLogs(trackingNumber)
  
  const headersList = headers()
  const country = getVisitorCountry(headersList)
  
  // Read accept-language header for initial language selection fallback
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
    <TrackingClient
      initialConsignment={consignment}
      trackingNumber={trackingNumber}
      initialCountry={country}
      defaultLocale={defaultLocale as any}
    />
  )
}
