import { createClient } from '@/lib/supabase/server'
import { SearchPageContent } from '@/components/search-page-content'

async function getTags() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('tags')
    .select('*')
    .order('name')

  return data || []
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; difficulty?: string; time?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const tags = await getTags()

  let query = supabase
    .from('recipes')
    .select(`
      *,
      author:profiles!author_id(id, username, full_name, avatar_url),
      tags:recipe_tags(tag:tags(*))
    `)
    .eq('visibility', 'public')

  // Search by query
  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`)
  }

  // Filter by difficulty
  if (params.difficulty) {
    query = query.eq('difficulty', params.difficulty)
  }

  // Filter by cook time
  if (params.time) {
    const timeRange = params.time.split('-')
    if (timeRange.length === 2) {
      query = query
        .gte('cook_time_minutes', parseInt(timeRange[0]))
        .lte('cook_time_minutes', parseInt(timeRange[1]))
    } else if (params.time.startsWith('>')) {
      query = query.gte('cook_time_minutes', parseInt(params.time.slice(1)))
    }
  }

  const { data: recipes } = await query.order('created_at', { ascending: false }).limit(50)

  // Filter by tag (client-side for now, can be optimized)
  let filteredRecipes = recipes || []
  if (params.tag) {
    filteredRecipes = filteredRecipes.filter((recipe: any) =>
      recipe.tags?.some((rt: any) => rt.tag.id === params.tag)
    )
  }

  // Get likes and comments count
  const recipeIds = filteredRecipes.map((r: any) => r.id)
  if (recipeIds.length > 0) {
    const { data: likesData } = await supabase
      .from('likes')
      .select('recipe_id')
      .in('recipe_id', recipeIds)

    const likesCountMap = new Map<string, number>()
    likesData?.forEach(like => {
      likesCountMap.set(like.recipe_id, (likesCountMap.get(like.recipe_id) || 0) + 1)
    })

    const { data: commentsData } = await supabase
      .from('comments')
      .select('recipe_id')
      .in('recipe_id', recipeIds)

    const commentsCountMap = new Map<string, number>()
    commentsData?.forEach(comment => {
      commentsCountMap.set(comment.recipe_id, (commentsCountMap.get(comment.recipe_id) || 0) + 1)
    })

    const { data: { user } } = await supabase.auth.getUser()
    const userLikes = user ? await supabase
      .from('likes')
      .select('recipe_id')
      .eq('user_id', user.id)
      .in('recipe_id', recipeIds)
      .then(({ data }) => new Set(data?.map(l => l.recipe_id) || [])) : new Set()

    filteredRecipes = filteredRecipes.map((recipe: any) => ({
      ...recipe,
      likes_count: likesCountMap.get(recipe.id) || 0,
      comments_count: commentsCountMap.get(recipe.id) || 0,
      is_liked: userLikes.has(recipe.id),
    }))
  }

  return (
    <SearchPageContent 
      tags={tags} 
      initialParams={params} 
      recipes={filteredRecipes}
    />
  )
}

