'use client'

import { RecipeForm } from '@/components/recipe-form'
import { useI18n } from '@/lib/i18n/context'

export function NewRecipePageContent() {
  const { t } = useI18n()

  return (
    <div className="container py-8 max-w-4xl mx-auto px-4">
      <h1 className="text-4xl font-bold mb-8">{t('recipe.create')}</h1>
      <RecipeForm />
    </div>
  )
}


