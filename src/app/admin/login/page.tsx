import { redirect } from 'next/navigation'

// Admin login is now served at /access — redirect any direct hits
export default function AdminLoginPage() {
  redirect('/access')
}
