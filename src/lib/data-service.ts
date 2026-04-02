'use server'

import { Recipe, RecipeInsert, RecipeUpdate } from '@/types/recipe'
import { seedRecipes } from '@/lib/seed-data'
import { supabase, isSupabaseEnabled } from '@/lib/supabase'

// In-memory storage for fallback when Supabase is not available
let mockRecipes: Recipe[] = seedRecipes.map(r => ({ ...r, id: r.id || crypto.randomUUID() })) as Recipe[]

function getMockRecipes(): Recipe[] {
  return [...mockRecipes].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export async function getUserRecipes(userId: string): Promise<Recipe[]> {
  if (!isSupabaseEnabled) {
    return getMockRecipes().filter(r => r.user_id === userId)
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error in getUserRecipes:', error)
      return getMockRecipes().filter(r => r.user_id === userId)
    }

    return data || []
  } catch (err) {
    console.error('Error fetching user recipes from Supabase:', err)
    return getMockRecipes().filter(r => r.user_id === userId)
  }
}

export async function getAllRecipes(): Promise<Recipe[]> {
  if (!isSupabaseEnabled) {
    return getMockRecipes()
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error in getAllRecipes:', error)
      return getMockRecipes()
    }

    return data || []
  } catch (err) {
    console.error('Error fetching recipes from Supabase:', err)
    return getMockRecipes()
  }
}

export async function getRecipeBySlug(slug: string): Promise<Recipe | null> {
  if (!isSupabaseEnabled) {
    return mockRecipes.find(r => r.slug === slug) || null
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .eq('slug', slug)
      .single()

    if (error) {
      console.error('Supabase error in getRecipeBySlug:', error)
      return null
    }

    return data
  } catch (err) {
    console.error('Error fetching recipe by slug:', err)
    return null
  }
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  if (!isSupabaseEnabled) {
    return mockRecipes.find(r => r.id === id) || null
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Supabase error in getRecipeById:', error)
      return null
    }

    return data
  } catch (err) {
    console.error('Error fetching recipe by id:', err)
    return null
  }
}

export async function searchRecipes(query: string): Promise<Recipe[]> {
  if (!isSupabaseEnabled) {
    const lowercaseQuery = query.toLowerCase()
    return mockRecipes.filter(r => 
      r.name.toLowerCase().includes(lowercaseQuery) ||
      r.category.some(c => c.toLowerCase().includes(lowercaseQuery)) ||
      r.ingredients.some(i => i.name.toLowerCase().includes(lowercaseQuery))
    )
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error in searchRecipes:', error)
      const lowercaseQuery = query.toLowerCase()
      return mockRecipes.filter(r => 
        r.name.toLowerCase().includes(lowercaseQuery) ||
        r.category.some(c => c.toLowerCase().includes(lowercaseQuery)) ||
        r.ingredients.some(i => i.name.toLowerCase().includes(lowercaseQuery))
      )
    }

    return data || []
  } catch (err) {
    console.error('Error searching recipes:', err)
    return mockRecipes
  }
}

export async function getRecipesByCategory(category: string): Promise<Recipe[]> {
  if (!isSupabaseEnabled) {
    return mockRecipes.filter(r => r.category.includes(category))
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .select('*')
      .contains('category', [category])
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error in getRecipesByCategory:', error)
      return mockRecipes.filter(r => r.category.includes(category))
    }

    return data || []
  } catch (err) {
    console.error('Error fetching recipes by category:', err)
    return mockRecipes
  }
}

export async function createRecipe(recipe: RecipeInsert, userId?: string): Promise<Recipe | null> {
  const newRecipeData = {
    ...recipe,
    user_id: userId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  if (!isSupabaseEnabled) {
    const newRecipe: Recipe = {
      ...newRecipeData,
      id: crypto.randomUUID(),
    } as Recipe
    
    mockRecipes.push(newRecipe)
    return newRecipe
  }

  try {
    const { data, error } = await supabase!
      .from('recipes')
      .insert(newRecipeData as any)
      .select()
      .single()

    if (error) {
      console.error('Supabase error in createRecipe:', error)
      return null
    }

    return data
  } catch (err) {
    console.error('Error creating recipe:', err)
    return null
  }
}

export async function updateRecipe(id: string, recipe: RecipeUpdate): Promise<Recipe | null> {
  const updateData = {
    ...recipe,
    updated_at: new Date().toISOString(),
  }

  if (!isSupabaseEnabled) {
    const index = mockRecipes.findIndex(r => r.id === id)
    if (index === -1) return null
    
    mockRecipes[index] = {
      ...mockRecipes[index],
      ...updateData,
    }
    return mockRecipes[index]
  }

  try {
    const { data, error } = await (supabase! as any)
      .from('recipes')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Supabase error in updateRecipe:', error)
      return null
    }

    return data
  } catch (err) {
    console.error('Error updating recipe:', err)
    return null
  }
}

export async function deleteRecipe(id: string): Promise<boolean> {
  if (!isSupabaseEnabled) {
    const index = mockRecipes.findIndex(r => r.id === id)
    if (index === -1) return false
    
    mockRecipes.splice(index, 1)
    return true
  }

  try {
    const { error } = await supabase!
      .from('recipes')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Supabase error in deleteRecipe:', error)
      return false
    }

    return true
  } catch (err) {
    console.error('Error deleting recipe:', err)
    return false
  }
}

export async function getFeaturedRecipes(limit: number = 3): Promise<Recipe[]> {
  const allRecipes = await getAllRecipes()
  return allRecipes.slice(0, limit)
}

export async function generateSlug(name: string): Promise<string> {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function resetToSeedData(): Promise<void> {
  mockRecipes = seedRecipes.map(r => ({ ...r, id: r.id || crypto.randomUUID() })) as Recipe[]
}
