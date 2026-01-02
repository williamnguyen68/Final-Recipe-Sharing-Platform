'use client'

import { RecipeForm } from '@/components/recipe-form'
import { Recipe } from '@/lib/types'

interface EditRecipePageContentProps {
  recipe: any
}

export function EditRecipePageContent({ recipe }: EditRecipePageContentProps) {
  // Transform recipe data to match Recipe type
  const recipeData: Recipe = {
    id: recipe.id,
    author_id: recipe.author_id,
    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description,
    servings: recipe.servings,
    cook_time_minutes: recipe.cook_time_minutes,
    difficulty: recipe.difficulty,
    cover_image_url: recipe.cover_image_url,
    visibility: recipe.visibility,
    created_at: recipe.created_at,
    updated_at: recipe.updated_at,
    author: recipe.author,
    ingredients: recipe.ingredients || [],
    steps: recipe.steps || [],
    tags: recipe.tags || [],
    images: recipe.images || [],
  }

  return (
    <div className="container py-8 max-w-4xl mx-auto px-4">
      <RecipeForm recipe={recipeData} />
    </div>
  )
}

