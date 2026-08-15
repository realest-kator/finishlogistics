import { headers } from 'next/headers'
import PublicHeader from '@/components/layout/PublicHeader'
import PublicFooter from '@/components/layout/PublicFooter'

export default async function ServicesLayout({ children }: { children: React.ReactNode }) {
  const headersList = headers()
  const countryCode = headersList.get('x-vercel-ip-country') || 'US'
  let countryName = 'United States of America'
  try {
    countryName = new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || 'Global'
  } catch {}

  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col font-sans">
      <PublicHeader detectedCountry={{ code: countryCode, name: countryName }} />
      <main className="flex-grow">{children}</main>
      <PublicFooter />
    </div>
  )
}
