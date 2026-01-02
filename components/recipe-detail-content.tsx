'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Clock, Users, MessageCircle, Edit } from 'lucide-react'
import { LikeButton } from '@/components/like-button'
import { CommentSection } from '@/components/comment-section'
import { formatDistanceToNow } from 'date-fns'
import { vi, enUS } from 'date-fns/locale'
import { useI18n } from '@/lib/i18n/context'
import { Button } from '@/components/ui/button'

interface RecipeDetailContentProps {
  recipe: any
}

export function RecipeDetailContent({ recipe }: RecipeDetailContentProps) {
  const { t, language } = useI18n()
  const locale = language === 'vi' ? vi : enUS

  const difficultyLabels = {
    easy: t('recipe.easy'),
    medium: t('recipe.medium'),
    hard: t('recipe.hard'),
  }

  const sortedSteps = recipe.steps?.sort((a: any, b: any) => a.step_number - b.step_number) || []
  const sortedIngredients = recipe.ingredients?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []
  const sortedImages = recipe.images?.sort((a: any, b: any) => a.sort_order - b.sort_order) || []

  return (
    <div className="container py-8 max-w-4xl mx-auto px-4">
      <div className="mb-6">
        <h1 className="text-4xl font-bold mb-2">{recipe.title}</h1>
        <div className="flex items-center gap-4 text-muted-foreground">
          <div className="flex items-center gap-2">
            {recipe.author?.avatar_url ? (
              <Image
                src={recipe.author.avatar_url}
                alt={recipe.author.username || 'User'}
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                {recipe.author?.username?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <span>{recipe.author?.full_name || recipe.author?.username || t('common.user')}</span>
          </div>
          <span>•</span>
          <span>{formatDistanceToNow(new Date(recipe.created_at), { addSuffix: true, locale })}</span>
        </div>
      </div>

      {recipe.cover_image_url && (
        <div className="relative w-full aspect-video mb-8 rounded-lg overflow-hidden">
          <Image
            src={recipe.cover_image_url}
            alt={recipe.title}
            fill
            className="object-cover"
          />
        </div>
      )}

      {sortedImages.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {sortedImages.map((image: any) => (
            <div key={image.id} className="relative aspect-square rounded-lg overflow-hidden">
              <Image
                src={image.image_url}
                alt={`${recipe.title} - Image ${image.sort_order}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-4 mb-8">
        {recipe.cook_time_minutes && (
          <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg">
            <Clock className="h-5 w-5" />
            <span>{recipe.cook_time_minutes} {t('recipe.minutes')}</span>
          </div>
        )}
        {recipe.servings && (
          <div className="flex items-center gap-2 px-4 py-2 bg-muted rounded-lg">
            <Users className="h-5 w-5" />
            <span>{recipe.servings} {t('recipe.portions')}</span>
          </div>
        )}
        <div className="px-4 py-2 bg-muted rounded-lg">
          <span>{t('recipe.difficultyLabel')}: {difficultyLabels[recipe.difficulty as keyof typeof difficultyLabels]}</span>
        </div>
      </div>

      {recipe.description && (
        <div className="mb-8">
          <p className="text-lg text-muted-foreground">{recipe.description}</p>
        </div>
      )}

      {recipe.tags && recipe.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {recipe.tags.map((rt: any) => (
            <span
              key={rt.tag.id}
              className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
            >
              {rt.tag.name}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-8 pb-8 border-b">
        <div className="flex items-center gap-4">
          <LikeButton recipeId={recipe.id} initialLiked={recipe.is_liked} initialCount={recipe.likes_count} />
          <div className="flex items-center gap-2 text-muted-foreground">
            <MessageCircle className="h-5 w-5" />
            <span>{recipe.comments_count} {t('recipe.comments')}</span>
          </div>
        </div>
        {recipe.is_author && (
          <Link href={`/recipes/${recipe.id}/edit`}>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              {t('recipe.edit')}
            </Button>
          </Link>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">{t('recipe.ingredientsTitle')}</h2>
          <ul className="space-y-2">
            {sortedIngredients.map((ingredient: any) => (
              <li key={ingredient.id} className="flex items-start gap-2">
                <span className="mt-1">•</span>
                <span>
                  {ingredient.quantity && <strong>{ingredient.quantity}</strong>}{' '}
                  {ingredient.name}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-bold mb-4">{t('recipe.stepsTitle')}</h2>
          <ol className="space-y-4">
            {sortedSteps.map((step: any) => (
              <li key={step.id} className="flex gap-4">
                <span className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {step.step_number}
                </span>
                <div className="flex-1">
                  <p className="mb-2">{step.instruction}</p>
                  {step.image_url && (
                    <div className="relative w-full aspect-video rounded-lg overflow-hidden mt-2">
                      <Image
                        src={step.image_url}
                        alt={`${t('recipe.step')} ${step.step_number}`}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <CommentSection recipeId={recipe.id} />
    </div>
  )
}


