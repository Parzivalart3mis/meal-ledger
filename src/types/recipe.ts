export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      recipes: {
        Row: {
          id: string
          name: string
          slug: string
          description: string
          category: string[]
          prep_time: number
          cook_time: number
          servings: number
          image_url: string | null
          image_source: 'upload' | 'unsplash' | 'pexels' | null
          image_attribution: string | null
          video_url: string | null
          ingredients: Ingredient[]
          instructions: string[]
          nutrition: Nutrition
          user_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description: string
          category: string[]
          prep_time: number
          cook_time: number
          servings: number
          image_url?: string | null
          image_source?: 'upload' | 'unsplash' | 'pexels' | null
          image_attribution?: string | null
          video_url?: string | null
          ingredients: Ingredient[]
          instructions: string[]
          nutrition: Nutrition
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string
          category?: string[]
          prep_time?: number
          cook_time?: number
          servings?: number
          image_url?: string | null
          image_source?: 'upload' | 'unsplash' | 'pexels' | null
          image_attribution?: string | null
          video_url?: string | null
          ingredients?: Ingredient[]
          instructions?: string[]
          nutrition?: Nutrition
          user_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export interface Ingredient {
  name: string
  quantity: number
  unit: string
}

export interface Nutrition {
  calories: number | null
  total_fat: number | null
  saturated_fat: number | null
  polyunsaturated_fat: number | null
  monounsaturated_fat: number | null
  trans_fat: number | null
  cholesterol: number | null
  sodium: number | null
  potassium: number | null
  total_carbohydrates: number | null
  dietary_fiber: number | null
  sugars: number | null
  added_sugars: number | null
  sugar_alcohols: number | null
  protein: number | null
  vitamin_a: number | null
  vitamin_c: number | null
  calcium: number | null
  iron: number | null
  vitamin_d: number | null
  estimated_fields: string[]
}

export type Recipe = Database['public']['Tables']['recipes']['Row']
export type RecipeInsert = Database['public']['Tables']['recipes']['Insert']
export type RecipeUpdate = Database['public']['Tables']['recipes']['Update']
