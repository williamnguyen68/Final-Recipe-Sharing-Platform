'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Trash2, Upload } from 'lucide-react'
import { Recipe, RecipeIngredient, RecipeStep } from '@/lib/types'
import { useI18n } from '@/lib/i18n/context'

interface RecipeFormIngredient {
  name: string
  quantity: string
  sort_order: number
}

interface RecipeFormStep {
  step_number: number
  instruction: string
  image_url: string | null
}

interface RecipeFormData {
  title: string
  description: string
  servings: number
  cook_time_minutes: number
  difficulty: 'easy' | 'medium' | 'hard'
  ingredients: RecipeFormIngredient[]
  steps: RecipeFormStep[]
  images: File[]
  existingImages: string[] // URLs of existing images
  deletedImages: string[] // URLs of images to delete
}

export function RecipeForm({ recipe }: { recipe?: Recipe }) {
  const router = useRouter()
  const { t } = useI18n()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<RecipeFormData>({
    title: recipe?.title || '',
    description: recipe?.description || '',
    servings: recipe?.servings || 1,
    cook_time_minutes: recipe?.cook_time_minutes || 0,
    difficulty: recipe?.difficulty || 'medium',
    ingredients: recipe?.ingredients?.map(ing => ({ name: ing.name, quantity: ing.quantity || '', sort_order: ing.sort_order })) || [{ name: '', quantity: '', sort_order: 0 }],
    steps: recipe?.steps?.map(step => ({ step_number: step.step_number, instruction: step.instruction, image_url: step.image_url })) || [{ step_number: 1, instruction: '', image_url: null }],
    images: [],
    existingImages: recipe?.images?.map((img: any) => img.image_url).filter((url: string) => url) || (recipe?.cover_image_url ? [recipe.cover_image_url] : []),
    deletedImages: [],
  })

  const handleInputChange = (field: keyof RecipeFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const addIngredient = () => {
    setFormData(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { name: '', quantity: '', sort_order: prev.ingredients.length }],
    }))
  }

  const removeIngredient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index).map((ing, i) => ({ ...ing, sort_order: i })),
    }))
  }

  const updateIngredient = (index: number, field: 'name' | 'quantity', value: string) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.map((ing, i) =>
        i === index ? { ...ing, [field]: value } : ing
      ),
    }))
  }

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, { step_number: prev.steps.length + 1, instruction: '', image_url: null }],
    }))
  }

  const removeStep = (index: number) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index).map((step, i) => ({ ...step, step_number: i + 1 })),
    }))
  }

  const updateStep = (index: number, instruction: string) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map((step, i) =>
        i === index ? { ...step, instruction } : step
      ),
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 5) {
      alert(t('recipe.maxImages'))
      return
    }
    setFormData(prev => ({ ...prev, images: [...prev.images, ...files].slice(0, 5) }))
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }))
  }

  const removeExistingImage = (url: string) => {
    setFormData(prev => ({
      ...prev,
      deletedImages: [...prev.deletedImages, url],
      existingImages: prev.existingImages.filter(img => img !== url),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    try {
      // Upload new images to Supabase Storage
      const newImageUrls: string[] = []
      
      if (formData.images.length > 0) {
        // Check if bucket exists by trying to list it
        const { error: bucketError } = await supabase.storage
          .from('recipe-images')
          .list('', { limit: 1 })

        if (bucketError) {
          if (bucketError.message?.includes('not found') || bucketError.message?.includes('Bucket')) {
            throw new Error(
              t('recipe.bucketNotCreatedShort') + '\n\nSee SETUP.md file for more details.'
            )
          }
          throw bucketError
        }

        for (const image of formData.images) {
          const fileExt = image.name.split('.').pop()
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
          const filePath = `recipes/${fileName}`

          const { error: uploadError } = await supabase.storage
            .from('recipe-images')
            .upload(filePath, image, {
              cacheControl: '3600',
              upsert: false
            })

          if (uploadError) {
            if (uploadError.message?.includes('not found') || uploadError.message?.includes('Bucket')) {
              throw new Error(t('recipe.bucketNotCreatedShort'))
            }
            throw uploadError
          }

          const { data: { publicUrl } } = supabase.storage
            .from('recipe-images')
            .getPublicUrl(filePath)

          newImageUrls.push(publicUrl)
        }
      }

      // Combine existing images (not deleted) with new images
      const allImageUrls = [
        ...formData.existingImages.filter(url => !formData.deletedImages.includes(url)),
        ...newImageUrls
      ]

      const isEditMode = !!recipe?.id
      let recipeId = recipe?.id

      if (isEditMode) {
        // Update existing recipe
        const slug = formData.title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')

        const updateData: any = {
          title: formData.title,
          slug: slug,
          description: formData.description,
          servings: formData.servings,
          cook_time_minutes: formData.cook_time_minutes,
          difficulty: formData.difficulty,
        }

        // Update cover_image_url with first available image
        updateData.cover_image_url = allImageUrls[0] || null

        const { data: recipeData, error: recipeError } = await supabase
          .from('recipes')
          .update(updateData)
          .eq('id', recipe.id)
          .select()
          .single()

        if (recipeError) throw recipeError
        recipeId = recipeData.id

        // Delete existing ingredients, steps, and images
        await supabase.from('recipe_ingredients').delete().eq('recipe_id', recipe.id)
        await supabase.from('recipe_steps').delete().eq('recipe_id', recipe.id)
        await supabase.from('recipe_images').delete().eq('recipe_id', recipe.id)
      } else {
        // Create new recipe
        const slug = formData.title
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '')

        const { data: recipeData, error: recipeError } = await supabase
          .from('recipes')
          .insert({
            author_id: user.id,
            title: formData.title,
            slug: slug,
            description: formData.description,
            servings: formData.servings,
            cook_time_minutes: formData.cook_time_minutes,
            difficulty: formData.difficulty,
            cover_image_url: allImageUrls[0] || null,
            visibility: 'public',
          })
          .select()
          .single()

        if (recipeError) throw recipeError
        recipeId = recipeData.id
      }

      // Insert/Update ingredients
      if (formData.ingredients.length > 0 && formData.ingredients[0].name) {
        const { error: ingError } = await supabase
          .from('recipe_ingredients')
          .insert(
            formData.ingredients
              .filter(ing => ing.name.trim())
              .map((ing, i) => ({
                recipe_id: recipeId,
                name: ing.name,
                quantity: ing.quantity || null,
                sort_order: i,
              }))
          )

        if (ingError) throw ingError
      }

      // Insert/Update steps
      if (formData.steps.length > 0 && formData.steps[0].instruction) {
        const { error: stepsError } = await supabase
          .from('recipe_steps')
          .insert(
            formData.steps
              .filter(step => step.instruction.trim())
              .map(step => ({
                recipe_id: recipeId,
                step_number: step.step_number,
                instruction: step.instruction,
                image_url: step.image_url,
              }))
          )

        if (stepsError) throw stepsError
      }

      // Insert/Update additional images (skip first one as it's cover_image_url)
      if (allImageUrls.length > 1) {
        const { error: imagesError } = await supabase
          .from('recipe_images')
          .insert(
            allImageUrls.slice(1).map((url, i) => ({
              recipe_id: recipeId,
              image_url: url,
              sort_order: i + 1,
            }))
          )

        if (imagesError) throw imagesError
      }

      router.push(`/recipes/${recipeId}`)
    } catch (error: any) {
      console.error(`Error ${recipe?.id ? 'updating' : 'creating'} recipe:`, error)
      const errorMessage = error.message || (recipe?.id ? t('recipe.errorUpdating') : t('recipe.errorCreating'))
      
      // Show more helpful error messages
      if (errorMessage.includes('Bucket') || errorMessage.includes('bucket')) {
        alert(t('recipe.bucketNotCreated'))
      } else if (errorMessage.includes('permission') || errorMessage.includes('policy')) {
        alert(t('recipe.noUploadPermission'))
      } else {
        alert('❌ ' + t('common.error') + ': ' + errorMessage)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{recipe?.id ? t('recipe.edit') : t('recipe.create')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">{t('recipe.title')} *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="description">{t('recipe.description')}</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              rows={3}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="servings">{t('recipe.servings')}</Label>
              <Input
                id="servings"
                type="number"
                min="1"
                value={formData.servings}
                onChange={(e) => handleInputChange('servings', parseInt(e.target.value) || 1)}
              />
            </div>
            <div>
              <Label htmlFor="cook_time">{t('recipe.cookTime')}</Label>
              <Input
                id="cook_time"
                type="number"
                min="0"
                value={formData.cook_time_minutes}
                onChange={(e) => handleInputChange('cook_time_minutes', parseInt(e.target.value) || 0)}
              />
            </div>
            <div>
              <Label htmlFor="difficulty">{t('recipe.difficulty')}</Label>
              <Select
                id="difficulty"
                value={formData.difficulty}
                onChange={(e) => handleInputChange('difficulty', e.target.value as 'easy' | 'medium' | 'hard')}
              >
                <option value="easy">{t('recipe.easy')}</option>
                <option value="medium">{t('recipe.medium')}</option>
                <option value="hard">{t('recipe.hard')}</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('recipe.ingredients')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.ingredients.map((ingredient, index) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder={t('recipe.quantity')}
                value={ingredient.quantity || ''}
                onChange={(e) => updateIngredient(index, 'quantity', e.target.value)}
                className="w-1/3"
              />
              <Input
                placeholder={t('recipe.ingredientName')}
                value={ingredient.name}
                onChange={(e) => updateIngredient(index, 'name', e.target.value)}
                className="flex-1"
              />
              {formData.ingredients.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeIngredient(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addIngredient}>
            <Plus className="h-4 w-4 mr-2" />
            {t('recipe.addIngredient')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('recipe.steps')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.steps.map((step, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{t('recipe.step')} {step.step_number}:</span>
                {formData.steps.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeStep(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Textarea
                placeholder={t('recipe.stepDescription')}
                value={step.instruction}
                onChange={(e) => updateStep(index, e.target.value)}
                rows={3}
              />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={addStep}>
            <Plus className="h-4 w-4 mr-2" />
            {t('recipe.addStep')}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t('recipe.images')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4 mr-2" />
              {t('recipe.chooseImage')}
            </Button>
            <span className="text-sm text-muted-foreground">
              {(formData.existingImages.length - formData.deletedImages.length + formData.images.length)}/5 {t('recipe.imagesSelected')}
            </span>
          </div>
          {(formData.existingImages.length > formData.deletedImages.length || formData.images.length > 0) && (
            <div className="grid grid-cols-5 gap-4">
              {/* Existing images */}
              {formData.existingImages
                .filter(url => !formData.deletedImages.includes(url))
                .map((url, index) => (
                  <div key={`existing-${index}`} className="relative aspect-square rounded-lg overflow-hidden border">
                    <img
                      src={url}
                      alt={`Existing ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => removeExistingImage(url)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              {/* New images */}
              {formData.images.map((image, index) => (
                <div key={`new-${index}`} className="relative aspect-square rounded-lg overflow-hidden border">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={() => removeImage(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading} className="flex-1">
          {loading 
            ? (recipe?.id ? t('recipe.saving') : t('recipe.creating'))
            : (recipe?.id ? t('recipe.saveButton') : t('recipe.createRecipe'))
          }
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          {t('recipe.cancel')}
        </Button>
      </div>
    </form>
  )
}

