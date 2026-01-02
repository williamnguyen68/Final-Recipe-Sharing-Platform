import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { RecipeDetailContent } from '@/components/recipe-detail-content'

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

  // Get likes and comments count
  const { data: likes } = await supabase
    .from('likes')
    .select('user_id')
    .eq('recipe_id', id)

  const { data: { user } } = await supabase.auth.getUser()
  const isLiked = user && likes?.some(like => like.user_id === user.id) || false
  const isAuthor = user && recipe.author_id === user.id

  const { data: comments } = await supabase
    .from('comments')
    .select('id')
    .eq('recipe_id', id)

  return {
    ...recipe,
    likes_count: likes?.length || 0,
    comments_count: comments?.length || 0,
    is_liked: isLiked,
    is_author: isAuthor,
  }
}

export default async function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  // Validate id
  if (!id || typeof id !== 'string') {
    notFound()
  }

  const recipe = await getRecipe(id)

  if (!recipe) {
    notFound()
  }

  return <RecipeDetailContent recipe={recipe} />
}

