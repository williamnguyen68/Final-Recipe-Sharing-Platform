'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Heart, Clock, Users } from 'lucide-react'
import { Recipe } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { vi, enUS } from 'date-fns/locale'
import { useI18n } from '@/lib/i18n/context'

interface RecipeCardProps {
  recipe: Recipe & {
    author?: { id: string; username: string | null; full_name: string | null; avatar_url: string | null }
    likes_count?: number
    comments_count?: number
    is_liked?: boolean
  }
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const { t, language } = useI18n()
  const locale = language === 'vi' ? vi : enUS
  
  const difficultyColors = {
    easy: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    hard: 'bg-red-100 text-red-800',
  }

  const difficultyLabels = {
    easy: t('recipe.easy'),
    medium: t('recipe.medium'),
    hard: t('recipe.hard'),
  }

  return (
    <Link href={`/recipes/${recipe.id}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col">
        <div className="relative w-full aspect-video bg-gray-200">
          {recipe.cover_image_url ? (
            <Image
              src={recipe.cover_image_url}
              alt={recipe.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              🍳
            </div>
          )}
          <div className="absolute top-2 right-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${difficultyColors[recipe.difficulty]}`}>
              {difficultyLabels[recipe.difficulty]}
            </span>
          </div>
        </div>
        <CardContent className="p-4 flex-1">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">{recipe.title}</h3>
          {recipe.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
              {recipe.description}
            </p>
          )}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            {recipe.cook_time_minutes && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{recipe.cook_time_minutes} {t('recipe.minutes')}</span>
              </div>
            )}
            {recipe.servings && (
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{recipe.servings} {t('recipe.portions')}</span>
              </div>
            )}
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            {recipe.author?.avatar_url ? (
              <Image
                src={recipe.author.avatar_url}
                alt={recipe.author.username || 'User'}
                width={24}
                height={24}
                className="rounded-full"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gray-300 flex items-center justify-center text-xs">
                {recipe.author?.username?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <span className="text-muted-foreground">
              {recipe.author?.full_name || recipe.author?.username || t('common.user')}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Heart className={`h-4 w-4 ${recipe.is_liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{recipe.likes_count || 0}</span>
            </div>
            <span className="text-muted-foreground">
              {formatDistanceToNow(new Date(recipe.created_at), { addSuffix: true, locale })}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  )
}

