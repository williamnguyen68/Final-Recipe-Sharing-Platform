import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { EditRecipePageContent } from '@/components/edit-recipe-page-content'

async function getRecipe(id: string) {
  const supabase = await createClient()
  
  const { data: recipe, error } = await supabase
    .from('recipes')
    .select(`
      *,
      author:profiles!author_id(id, username, full_name, avatar_url, bio),
      ingredients:recipe_ingredients(*),
      steps:recipe_steps(*),
      tags:recipe_tags(tag:tags(*)),
      images:recipe_images(*)
    `)
    .eq('id', id)
    .single()

  if (error || !recipe) {
    return null
  }

  // Check if user is the author
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || recipe.author_id !== user.id) {
    return null
  }

  return recipe
}

export default async function EditRecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  // Validate id
  if (!id || typeof id !== 'string') {
    notFound()
  }

  const recipe = await getRecipe(id)

  if (!recipe) {
    notFound()
  }

  return <EditRecipePageContent recipe={recipe} />
}

