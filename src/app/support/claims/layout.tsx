import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'File a Claims Request | Finish Logistics',
  description: 'Submit a claim for a lost, damaged, or delayed shipment. Our team investigates and resolves all claims within 10-14 business days.',
}

export default function ClaimsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
