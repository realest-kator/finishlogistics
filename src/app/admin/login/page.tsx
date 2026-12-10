import { notFound } from 'next/navigation'

// /admin/login is a trap page — it returns 404 to conceal the real admin URL (/access).
export default function AdminLoginPage() {
  notFound()
}
