export type DifficultyLevel = 'easy' | 'medium' | 'hard'
export type VisibilityType = 'public' | 'private'

export interface Profile {
  id: string
  username: string | null
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
  updated_at: string
}

export interface Tag {
  id: string
  name: string
  slug: string
  created_at: string
}

export interface Recipe {
  id: string
  author_id: string
  title: string
  slug: string
  description: string | null
  servings: number
  cook_time_minutes: number | null
  difficulty: DifficultyLevel
  cover_image_url: string | null
  visibility: VisibilityType
  created_at: string
  updated_at: string
  author?: Profile
  ingredients?: RecipeIngredient[]
  steps?: RecipeStep[]
  tags?: Tag[]
  images?: RecipeImage[]
  likes_count?: number
  comments_count?: number
  is_liked?: boolean
}

export interface RecipeIngredient {
  id: string
  recipe_id: string
  name: string
  quantity: string | null
  sort_order: number
  created_at: string
}

export interface RecipeStep {
  id: string
  recipe_id: string
  step_number: number
  instruction: string
  image_url: string | null
  created_at: string
}

export interface RecipeImage {
  id: string
  recipe_id: string
  image_url: string
  sort_order: number
  created_at: string
}

export interface Like {
  recipe_id: string
  user_id: string
  created_at: string
}

export interface Comment {
  id: string
  recipe_id: string
  user_id: string
  content: string
  created_at: string
  updated_at: string
  user?: Profile
}


