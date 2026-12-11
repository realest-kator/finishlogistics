import type { Metadata } from 'next'
import ClaimsContent from './ClaimsContent'

export const metadata: Metadata = {
  title: 'File a Claims Request',
  description: 'Submit a damage, loss, or delay claim for your Finish Logistics shipment. Our team investigates within 10–14 business days.',
}

export default function ClaimsPage() {
  return <ClaimsContent />
}
