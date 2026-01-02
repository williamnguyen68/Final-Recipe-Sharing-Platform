import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ProfileContent } from '@/components/profile-content'

async function getProfile(userId: string) {
  const supabase = await createClient()
  
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !profile) {
    return null
  }

  return profile
}

async function getUserRecipes(userId: string) {
  try {
    const supabase = await createClient()
    
    // First, get recipes without nested relationships to avoid ambiguity
    const { data: recipes, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('author_id', userId)
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching recipes:', error.message || error)
      return []
    }

    if (!recipes || recipes.length === 0) {
      return []
    }

    // Get author info separately
    const { data: author } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .eq('id', userId)
      .single()

    // Get tags for all recipes
    const recipeIds = recipes.map(r => r.id)
    const { data: recipeTagsData } = await supabase
      .from('recipe_tags')
      .select(`
        recipe_id,
        tag:tags(id, name, slug)
      `)
      .in('recipe_id', recipeIds)

    // Group tags by recipe_id
    const tagsMap = new Map<string, any[]>()
    recipeTagsData?.forEach((rt: any) => {
      if (!tagsMap.has(rt.recipe_id)) {
        tagsMap.set(rt.recipe_id, [])
      }
      if (rt.tag) {
        tagsMap.get(rt.recipe_id)!.push(rt.tag)
      }
    })

    // Get likes and comments count
    const [likesResult, commentsResult, userResult] = await Promise.all([
      supabase
        .from('likes')
        .select('recipe_id')
        .in('recipe_id', recipeIds),
      supabase
        .from('comments')
        .select('recipe_id')
        .in('recipe_id', recipeIds),
      supabase.auth.getUser()
    ])

    const likesCountMap = new Map<string, number>()
    likesResult.data?.forEach(like => {
      likesCountMap.set(like.recipe_id, (likesCountMap.get(like.recipe_id) || 0) + 1)
    })

    const commentsCountMap = new Map<string, number>()
    commentsResult.data?.forEach(comment => {
      commentsCountMap.set(comment.recipe_id, (commentsCountMap.get(comment.recipe_id) || 0) + 1)
    })

    const user = userResult.data?.user
    let userLikes = new Set<string>()
    
    if (user) {
      const { data: userLikesData } = await supabase
        .from('likes')
        .select('recipe_id')
        .eq('user_id', user.id)
        .in('recipe_id', recipeIds)
      
      userLikes = new Set(userLikesData?.map(l => l.recipe_id) || [])
    }

    return recipes.map((recipe: any) => ({
      ...recipe,
      author: author || null,
      tags: tagsMap.get(recipe.id) || [],
      likes_count: likesCountMap.get(recipe.id) || 0,
      comments_count: commentsCountMap.get(recipe.id) || 0,
      is_liked: userLikes.has(recipe.id),
    }))
  } catch (error: any) {
    console.error('Unexpected error in getUserRecipes:', error.message || error)
    return []
  }
}

async function getUserLikedRecipes(userId: string) {
  try {
    const supabase = await createClient()
    
    // Get all recipe IDs that user has liked
    const { data: likes, error: likesError } = await supabase
      .from('likes')
      .select('recipe_id')
      .eq('user_id', userId)

    if (likesError) {
      console.error('Error fetching liked recipes:', likesError.message || likesError)
      return []
    }

    if (!likes || likes.length === 0) {
      return []
    }

    const recipeIds = likes.map(l => l.recipe_id)

    // Get recipes
    const { data: recipes, error: recipesError } = await supabase
      .from('recipes')
      .select('*')
      .in('id', recipeIds)
      .eq('visibility', 'public')
      .order('created_at', { ascending: false })

    if (recipesError) {
      console.error('Error fetching recipes:', recipesError.message || recipesError)
      return []
    }

    if (!recipes || recipes.length === 0) {
      return []
    }

    // Get authors for all recipes
    const authorIds = [...new Set(recipes.map(r => r.author_id))]
    const { data: authors } = await supabase
      .from('profiles')
      .select('id, username, full_name, avatar_url')
      .in('id', authorIds)

    const authorsMap = new Map(authors?.map(a => [a.id, a]) || [])

    // Get tags for all recipes
    const { data: recipeTagsData } = await supabase
      .from('recipe_tags')
      .select(`
        recipe_id,
        tag:tags(id, name, slug)
      `)
      .in('recipe_id', recipeIds)

    // Group tags by recipe_id
    const tagsMap = new Map<string, any[]>()
    recipeTagsData?.forEach((rt: any) => {
      if (!tagsMap.has(rt.recipe_id)) {
        tagsMap.set(rt.recipe_id, [])
      }
      if (rt.tag) {
        tagsMap.get(rt.recipe_id)!.push(rt.tag)
      }
    })

    // Get likes and comments count
    const [likesResult, commentsResult, userResult] = await Promise.all([
      supabase
        .from('likes')
        .select('recipe_id')
        .in('recipe_id', recipeIds),
      supabase
        .from('comments')
        .select('recipe_id')
        .in('recipe_id', recipeIds),
      supabase.auth.getUser()
    ])

    const likesCountMap = new Map<string, number>()
    likesResult.data?.forEach(like => {
      likesCountMap.set(like.recipe_id, (likesCountMap.get(like.recipe_id) || 0) + 1)
    })

    const commentsCountMap = new Map<string, number>()
    commentsResult.data?.forEach(comment => {
      commentsCountMap.set(comment.recipe_id, (commentsCountMap.get(comment.recipe_id) || 0) + 1)
    })

    const user = userResult.data?.user
    let userLikes = new Set<string>()
    
    if (user) {
      const { data: userLikesData } = await supabase
        .from('likes')
        .select('recipe_id')
        .eq('user_id', user.id)
        .in('recipe_id', recipeIds)
      
      userLikes = new Set(userLikesData?.map(l => l.recipe_id) || [])
    }

    return recipes.map((recipe: any) => ({
      ...recipe,
      author: authorsMap.get(recipe.author_id) || null,
      tags: tagsMap.get(recipe.id) || [],
      likes_count: likesCountMap.get(recipe.id) || 0,
      comments_count: commentsCountMap.get(recipe.id) || 0,
      is_liked: userLikes.has(recipe.id),
    }))
  } catch (error: any) {
    console.error('Unexpected error in getUserLikedRecipes:', error.message || error)
    return []
  }
}

async function getUserStats(userId: string) {
  const supabase = await createClient()
  
  const { data: recipes } = await supabase
    .from('recipes')
    .select('id')
    .eq('author_id', userId)

  const recipeIds = recipes?.map(r => r.id) || []
  
  let totalLikes = 0
  let totalComments = 0

  if (recipeIds.length > 0) {
    const { data: likes } = await supabase
      .from('likes')
      .select('id')
      .in('recipe_id', recipeIds)

    const { data: comments } = await supabase
      .from('comments')
      .select('id')
      .in('recipe_id', recipeIds)

    totalLikes = likes?.length || 0
    totalComments = comments?.length || 0
  }

  return {
    recipesCount: recipes?.length || 0,
    totalLikes,
    totalComments,
  }
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  // Validate id
  if (!id || typeof id !== 'string') {
    notFound()
  }

  const profile = await getProfile(id)
  const recipes = await getUserRecipes(id)
  const likedRecipes = await getUserLikedRecipes(id)
  const stats = await getUserStats(id)

  if (!profile) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isOwnProfile = user?.id === id

  return (
    <ProfileContent 
      profile={profile}
      recipes={recipes}
      likedRecipes={likedRecipes}
      stats={stats}
      isOwnProfile={isOwnProfile}
    />
  )
}

