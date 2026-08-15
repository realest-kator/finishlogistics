import { redirect } from 'next/navigation'

interface PageProps {
  params: {
    id: string
  }
}

export default function TrackingRedirectPage({ params }: PageProps) {
  redirect(`/track/${params.id}`)
}
