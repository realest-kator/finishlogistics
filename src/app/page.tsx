import { headers } from 'next/headers'
import HomeClient from '@/components/home/HomeClient'
import { getVisitorCountry } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

export default function Page() {
  const headersList = headers()
  const country = getVisitorCountry(headersList)
  
  // Parse accept-language header to guess best initial locale (en, es, fr, ko)
  const acceptLanguage = headersList.get('accept-language') || ''
  let defaultLocale = 'en'
  if (acceptLanguage.includes('ko') || acceptLanguage.includes('KR')) {
    defaultLocale = 'ko'
  } else if (acceptLanguage.includes('es') || acceptLanguage.includes('ES')) {
    defaultLocale = 'es'
  } else if (acceptLanguage.includes('fr') || acceptLanguage.includes('FR')) {
    defaultLocale = 'fr'
  }

  return <HomeClient initialCountry={country} defaultLocale={defaultLocale as any} />
}
