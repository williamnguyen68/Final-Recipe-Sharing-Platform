'use client'

import Image from 'next/image'
import { RecipeCard } from '@/components/recipe-card'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProfileEditButton } from '@/components/profile-edit-button'
import { formatDistanceToNow } from 'date-fns'
import { vi, enUS } from 'date-fns/locale'
import { useI18n } from '@/lib/i18n/context'

interface ProfileContentProps {
  profile: any
  recipes: any[]
  likedRecipes: any[]
  stats: {
    recipesCount: number
    totalLikes: number
    totalComments: number
  }
  isOwnProfile: boolean
}

export function ProfileContent({ profile, recipes, likedRecipes, stats, isOwnProfile }: ProfileContentProps) {
  const { t, language } = useI18n()
  const locale = language === 'vi' ? vi : enUS

  return (
    <div className="container py-8 max-w-6xl mx-auto px-4">
      {isOwnProfile && <ProfileEditButton profile={profile} />}
      
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={profile.username || 'User'}
                  width={120}
                  height={120}
                  className="rounded-full"
                />
              ) : (
                <div className="w-30 h-30 rounded-full bg-gray-300 flex items-center justify-center text-4xl">
                  {profile.username?.[0]?.toUpperCase() || profile.full_name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">
                {profile.full_name || profile.username || t('common.user')}
              </h1>
              {profile.username && (
                <p className="text-muted-foreground mb-4">@{profile.username}</p>
              )}
              {profile.bio && (
                <p className="mb-4">{profile.bio}</p>
              )}
              <div className="flex gap-6 text-sm">
                <div>
                  <span className="font-semibold">{stats.recipesCount}</span>
                  <span className="text-muted-foreground ml-1">{t('profile.recipes')}</span>
                </div>
                <div>
                  <span className="font-semibold">{stats.totalLikes}</span>
                  <span className="text-muted-foreground ml-1">{t('profile.likes')}</span>
                </div>
                <div>
                  <span className="font-semibold">{stats.totalComments}</span>
                  <span className="text-muted-foreground ml-1">{t('profile.comments')}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {t('profile.joined')} {formatDistanceToNow(new Date(profile.created_at), { addSuffix: true, locale })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posted" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="posted">
            {t('profile.postedRecipes')} ({recipes.length})
          </TabsTrigger>
          <TabsTrigger value="liked">
            {t('profile.likedRecipes')} ({likedRecipes.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="posted">
          {recipes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t('recipe.noRecipes')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe: any) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="liked">
          {likedRecipes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t('profile.noLikedRecipes')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {likedRecipes.map((recipe: any) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}


