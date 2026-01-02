'use client'

import { RecipeCard } from '@/components/recipe-card'
import { SearchForm } from '@/components/search-form'
import { useI18n } from '@/lib/i18n/context'

interface SearchPageContentProps {
  tags: any[]
  initialParams: { q?: string; tag?: string; difficulty?: string; time?: string }
  recipes: any[]
}

export function SearchPageContent({ tags, initialParams, recipes }: SearchPageContentProps) {
  const { t } = useI18n()

  return (
    <div className="container py-8 mx-auto px-4">
      <h1 className="text-4xl font-bold mb-8">{t('search.title')}</h1>
      
      <SearchForm tags={tags} initialParams={initialParams} />

      <div className="mt-8">
        {recipes.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>{t('search.noResults')}</p>
          </div>
        ) : (
          <>
            <p className="text-muted-foreground mb-4">
              {t('search.found')} {recipes.length} {t('search.recipes')}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recipes.map((recipe: any) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}


