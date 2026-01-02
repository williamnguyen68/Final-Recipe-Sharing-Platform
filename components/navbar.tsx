import { createClient } from '@/lib/supabase/server'
import { NavbarClient } from './navbar-client'

export async function Navbar() {
  let user = null
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    user = data.user
  } catch (error) {
    // If Supabase is not configured, user will be null
    console.error('Navbar auth error:', error)
  }

  return <NavbarClient user={user} />
}

