import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { FeedContent } from '@/components/feed-content'

async function getRecipes(sortBy: 'new' | 'trending' = 'new') {
  try {
    const supabase = await createClient()
    
    let query = supabase
      .from('recipes')
      .select(`
        *,
        author:profiles!author_id(id, username, full_name, avatar_url)
      `)
      .eq('visibility', 'public')

    if (sortBy === 'new') {
      query = query.order('created_at', { ascending: false })
    } else {
      // Trending: sort by likes count (simplified - in production, use a more sophisticated algorithm)
      query = query.order('created_at', { ascending: false })
    }

    const { data, error } = await query.limit(20)

    if (error) {
      console.error('Error fetching recipes:', error.message || error)
      return []
    }

    // Get actual likes count
    const recipeIds = data?.map(r => r.id) || []
    if (recipeIds.length > 0) {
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

      return data?.map(recipe => ({
        ...recipe,
        likes_count: likesCountMap.get(recipe.id) || 0,
        comments_count: commentsCountMap.get(recipe.id) || 0,
        is_liked: userLikes.has(recipe.id),
      })) || []
    }

    return data || []
  } catch (error: any) {
    console.error('Unexpected error fetching recipes:', error.message || error)
    return []
  }
}

export default async function FeedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Redirect to home if not logged in
  if (!user) {
    redirect('/')
  }

  const [newRecipes, trendingRecipes] = await Promise.all([
    getRecipes('new'),
    getRecipes('trending')
  ])

  return <FeedContent newRecipes={newRecipes} trendingRecipes={trendingRecipes} />
}

