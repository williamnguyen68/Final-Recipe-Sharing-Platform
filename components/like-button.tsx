'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface LikeButtonProps {
  recipeId: string
  initialLiked: boolean
  initialCount: number
}

export function LikeButton({ recipeId, initialLiked, initialCount }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLike = async () => {
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    if (liked) {
      const { error } = await supabase
        .from('likes')
        .delete()
        .eq('recipe_id', recipeId)
        .eq('user_id', user.id)

      if (!error) {
        setLiked(false)
        setCount(count - 1)
      }
    } else {
      const { error } = await supabase
        .from('likes')
        .insert({ recipe_id: recipeId, user_id: user.id })

      if (!error) {
        setLiked(true)
        setCount(count + 1)
      }
    }

    setLoading(false)
    router.refresh()
  }

  return (
    <button
      onClick={handleLike}
      disabled={loading}
      className="flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-muted transition-colors disabled:opacity-50"
    >
      <Heart className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
      <span>{count}</span>
    </button>
  )
}


