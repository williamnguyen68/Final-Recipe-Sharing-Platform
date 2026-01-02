'use client'

import { LoginForm } from '@/components/auth/login-form'
import { SignupForm } from '@/components/auth/signup-form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent } from '@/components/ui/card'
import { AuthRedirect } from '@/components/auth-redirect'
import { useI18n } from '@/lib/i18n/context'

export default function HomePage() {
  const { t } = useI18n()

  return (
    <>
      <AuthRedirect />
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold mb-2">🍳 {t('home.title')}</h1>
            <p className="text-lg text-muted-foreground">
              {t('home.subtitle')}
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">{t('home.login')}</TabsTrigger>
                  <TabsTrigger value="signup">{t('home.signup')}</TabsTrigger>
                </TabsList>
                <TabsContent value="login">
                  <LoginForm />
                </TabsContent>
                <TabsContent value="signup">
                  <SignupForm />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
