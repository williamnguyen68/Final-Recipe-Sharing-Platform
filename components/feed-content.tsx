'use client'

import { RecipeCard } from '@/components/recipe-card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useI18n } from '@/lib/i18n/context'

interface FeedContentProps {
  newRecipes: any[]
  trendingRecipes: any[]
}

export function FeedContent({ newRecipes, trendingRecipes }: FeedContentProps) {
  const { t } = useI18n()

  return (
    <div className="container py-8 mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">{t('feed.title')}</h1>
        <p className="text-muted-foreground">
          {t('feed.subtitle')}
        </p>
      </div>

      <Tabs defaultValue="new" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="new">{t('feed.new')}</TabsTrigger>
          <TabsTrigger value="trending">{t('feed.trending')}</TabsTrigger>
        </TabsList>
        <TabsContent value="new">
          {newRecipes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t('feed.noRecipes')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {newRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </TabsContent>
        <TabsContent value="trending">
          {trendingRecipes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{t('feed.noRecipes')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trendingRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}


