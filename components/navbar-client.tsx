'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Search, Plus, User, LogOut } from 'lucide-react'
import { useI18n } from '@/lib/i18n/context'
import { LanguageSwitcher } from './language-switcher'

interface NavbarClientProps {
  user: { id: string } | null
}

export function NavbarClient({ user }: NavbarClientProps) {
  const { t } = useI18n()

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 mx-auto">
        <Link href="/" className="flex items-center space-x-2">
          <span className="text-2xl font-bold">🍳 {t('home.title')}</span>
        </Link>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          
          {user ? (
            <>
              <Link href="/feed">
                <Button variant="ghost" size="sm">
                  {t('nav.explore')}
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="ghost" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  {t('nav.search')}
                </Button>
              </Link>
              <Link href="/recipes/new">
                <Button variant="default" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  {t('nav.postRecipe')}
                </Button>
              </Link>
              <Link href={`/profile/${user.id}`}>
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  {t('nav.profile')}
                </Button>
              </Link>
              <form action="/auth/signout" method="post">
                <Button type="submit" variant="ghost" size="sm">
                  <LogOut className="h-4 w-4 mr-2" />
                  {t('nav.logout')}
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/search">
                <Button variant="ghost" size="sm">
                  <Search className="h-4 w-4 mr-2" />
                  {t('nav.search')}
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}


