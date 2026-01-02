'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { formatDistanceToNow } from 'date-fns'
import { vi, enUS } from 'date-fns/locale'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useI18n } from '@/lib/i18n/context'

interface Comment {
  id: string
  content: string
  created_at: string
  user: {
    id: string
    username: string | null
    full_name: string | null
    avatar_url: string | null
  }
}

interface CommentSectionProps {
  recipeId: string
}

export function CommentSection({ recipeId }: CommentSectionProps) {
  const { t, language } = useI18n()
  const locale = language === 'vi' ? vi : enUS
  const [comments, setComments] = useState<Comment[]>([])
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchComments()
  }, [recipeId])

  const fetchComments = async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('comments')
      .select(`
        *,
        user:profiles(id, username, full_name, avatar_url)
      `)
      .eq('recipe_id', recipeId)
      .order('created_at', { ascending: false })

    if (data) {
      setComments(data as Comment[])
    }
    setFetching(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return

    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    const { error } = await supabase
      .from('comments')
      .insert({
        recipe_id: recipeId,
        user_id: user.id,
        content: content.trim(),
      })

    if (!error) {
      setContent('')
      fetchComments()
      router.refresh()
    }

    setLoading(false)
  }

  if (fetching) {
    return <div className="mt-8">{t('common.loading')}</div>
  }

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-bold mb-4">{t('recipe.comment')}</h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <Textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={t('recipe.writeComment')}
          className="mb-2"
          rows={3}
        />
        <Button type="submit" disabled={loading || !content.trim()}>
          {loading ? t('recipe.sending') : t('recipe.sendComment')}
        </Button>
      </form>

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-muted-foreground">{t('recipe.noComments')}</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4 p-4 border rounded-lg">
              {comment.user.avatar_url ? (
                <Image
                  src={comment.user.avatar_url}
                  alt={comment.user.username || 'User'}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
                  {comment.user.username?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold">
                    {comment.user.full_name || comment.user.username || t('common.user')}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true, locale })}
                  </span>
                </div>
                <p className="text-sm">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

