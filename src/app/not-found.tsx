import Link from 'next/link'
import Image from 'next/image'
import { Package, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-finish-gray-pale flex flex-col">
      <div className="bg-finish-yellow border-b-4 border-finish-red h-14 flex items-center px-6">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="Finish Logistics"
            width={140}
            height={38}
            priority
            unoptimized
            className="h-9 w-auto object-contain"
          />
        </Link>
      </div>
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-8xl font-black text-finish-yellow mb-4" style={{ WebkitTextStroke: '3px #D40000' }}>404</div>
          <Package className="w-12 h-12 text-finish-red mx-auto mb-4" />
          <h1 className="text-2xl font-black text-finish-charcoal mb-2">Page Not Found</h1>
          <p className="text-finish-gray text-sm mb-6">
            The page you&apos;re looking for has been moved, deleted, or never existed.
          </p>
          <Link href="/" className="btn-finish-red inline-flex items-center gap-2 px-6 py-3 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Homepage
          </Link>
        </div>
      </div>
    </div>
  )
}
