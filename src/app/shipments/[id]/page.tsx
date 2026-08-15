import { redirect } from 'next/navigation'

interface PageProps {
  params: { id: string }
}

export default function ShipmentsRedirectPage({ params }: PageProps) {
  if (params.id === 'new') {
    redirect('/shipments/new')
  }
  redirect(`/track/${params.id}`)
}
