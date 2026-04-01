import { Nutrition, Ingredient } from '@/types/recipe'
import { calculateNutritionWithLLM } from './llm-nutrition'

// Cache for LLM results to avoid repeated API calls
const llmCache = new Map<string, { nutrition: Nutrition; timestamp: number }>()
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// Common ingredient nutrition database (per 100g values from USDA) - FALLBACK ONLY

// Common ingredient nutrition database (per 100g values from USDA)
export const ingredientNutritionDB: Record<string, Partial<Nutrition>> = {
  // Proteins
  'chicken breast': { calories: 165, total_fat: 3.6, saturated_fat: 1, protein: 31, total_carbohydrates: 0, cholesterol: 85, sodium: 74, potassium: 256, vitamin_c: 0, calcium: 15, iron: 1, vitamin_a: 6 },
  'salmon': { calories: 208, total_fat: 13, saturated_fat: 3, protein: 20, total_carbohydrates: 0, cholesterol: 55, sodium: 59, potassium: 363, vitamin_c: 3.9, calcium: 9, iron: 0.3, vitamin_a: 40 },
  'beef': { calories: 250, total_fat: 15, saturated_fat: 6, protein: 26, total_carbohydrates: 0, cholesterol: 88, sodium: 72, potassium: 318, vitamin_c: 0, calcium: 18, iron: 2.6, vitamin_a: 7 },
  'pork': { calories: 242, total_fat: 14, saturated_fat: 5, protein: 27, total_carbohydrates: 0, cholesterol: 82, sodium: 62, potassium: 423, vitamin_c: 0.6, calcium: 19, iron: 0.9, vitamin_a: 2 },
  'tofu': { calories: 76, total_fat: 4.8, saturated_fat: 0.7, protein: 8, total_carbohydrates: 1.9, dietary_fiber: 0.3, cholesterol: 0, sodium: 7, potassium: 121, vitamin_c: 0.1, calcium: 350, iron: 5.4, vitamin_a: 1 },
  'eggs': { calories: 155, total_fat: 11, saturated_fat: 3.3, protein: 13, total_carbohydrates: 1.1, cholesterol: 373, sodium: 124, potassium: 126, vitamin_c: 0, calcium: 50, iron: 1.2, vitamin_a: 19 },
  'pancetta': { calories: 455, total_fat: 45, saturated_fat: 15, protein: 9, total_carbohydrates: 1, cholesterol: 70, sodium: 1620, potassium: 210, vitamin_c: 0, calcium: 10, iron: 0.5, vitamin_a: 10 },
  
  // Grains & Starches
  'rice': { calories: 130, total_fat: 0.3, saturated_fat: 0.1, protein: 2.7, total_carbohydrates: 28, dietary_fiber: 0.4, cholesterol: 0, sodium: 1, potassium: 35, vitamin_c: 0, calcium: 10, iron: 0.2, vitamin_a: 0 },
  'arborio rice': { calories: 130, total_fat: 0.3, saturated_fat: 0.1, protein: 2.6, total_carbohydrates: 29, dietary_fiber: 0.4, cholesterol: 0, sodium: 1, potassium: 35, vitamin_c: 0, calcium: 10, iron: 0.4, vitamin_a: 0 },
  'spaghetti': { calories: 371, total_fat: 1.5, saturated_fat: 0.2, protein: 13, total_carbohydrates: 75, dietary_fiber: 3, cholesterol: 0, sodium: 6, potassium: 223, vitamin_c: 0, calcium: 21, iron: 1.3, vitamin_a: 0 },
  'pasta': { calories: 371, total_fat: 1.5, saturated_fat: 0.2, protein: 13, total_carbohydrates: 75, dietary_fiber: 3, cholesterol: 0, sodium: 6, potassium: 223, vitamin_c: 0, calcium: 21, iron: 1.3, vitamin_a: 0 },
  'bread': { calories: 265, total_fat: 3.2, saturated_fat: 0.6, protein: 9, total_carbohydrates: 49, dietary_fiber: 2.7, cholesterol: 0, sodium: 491, potassium: 115, vitamin_c: 0, calcium: 160, iron: 3.6, vitamin_a: 0 },
  'sourdough bread': { calories: 289, total_fat: 1.8, saturated_fat: 0.3, protein: 9.5, total_carbohydrates: 58, dietary_fiber: 2.5, cholesterol: 0, sodium: 602, potassium: 128, vitamin_c: 0.8, calcium: 47, iron: 3.9, vitamin_a: 0 },
  'potatoes': { calories: 77, total_fat: 0.1, saturated_fat: 0, protein: 2, total_carbohydrates: 17, dietary_fiber: 2.2, cholesterol: 0, sodium: 6, potassium: 421, vitamin_c: 19.7, calcium: 12, iron: 0.8, vitamin_a: 2 },
  
  // Dairy
  'milk': { calories: 42, total_fat: 1, saturated_fat: 0.6, protein: 3.4, total_carbohydrates: 5, sugars: 5, cholesterol: 5, sodium: 44, potassium: 150, vitamin_c: 0, calcium: 125, iron: 0, vitamin_a: 14, vitamin_d: 10 },
  'cheese': { calories: 402, total_fat: 33, saturated_fat: 21, protein: 25, total_carbohydrates: 1.3, cholesterol: 105, sodium: 621, potassium: 98, vitamin_c: 0, calcium: 721, iron: 0.7, vitamin_a: 56, vitamin_d: 6 },
  'parmesan': { calories: 420, total_fat: 28, saturated_fat: 17, protein: 38, total_carbohydrates: 3.2, cholesterol: 68, sodium: 1529, potassium: 125, vitamin_c: 0, calcium: 853, iron: 0.5, vitamin_a: 53 },
  'pecorino': { calories: 387, total_fat: 32, saturated_fat: 19, protein: 25, total_carbohydrates: 0, cholesterol: 100, sodium: 1600, potassium: 90, vitamin_c: 0, calcium: 850, iron: 0.5, vitamin_a: 45 },
  'butter': { calories: 717, total_fat: 81, saturated_fat: 51, protein: 0.9, total_carbohydrates: 0.1, cholesterol: 215, sodium: 11, potassium: 24, vitamin_c: 0, calcium: 24, iron: 0, vitamin_a: 76, vitamin_d: 15 },
  
  // Vegetables
  'tomatoes': { calories: 18, total_fat: 0.2, saturated_fat: 0, protein: 0.9, total_carbohydrates: 3.9, dietary_fiber: 1.2, sugars: 2.6, cholesterol: 0, sodium: 5, potassium: 237, vitamin_c: 13.7, calcium: 10, iron: 0.3, vitamin_a: 42 },
  'onion': { calories: 40, total_fat: 0.1, saturated_fat: 0, protein: 1.1, total_carbohydrates: 9.3, dietary_fiber: 1.7, sugars: 4.2, cholesterol: 0, sodium: 4, potassium: 146, vitamin_c: 7.4, calcium: 23, iron: 0.2, vitamin_a: 0 },
  'garlic': { calories: 149, total_fat: 0.5, saturated_fat: 0.1, protein: 6.4, total_carbohydrates: 33, dietary_fiber: 2.1, sugars: 1, cholesterol: 0, sodium: 17, potassium: 401, vitamin_c: 31.2, calcium: 181, iron: 1.7, vitamin_a: 9 },
  'carrots': { calories: 41, total_fat: 0.2, saturated_fat: 0, protein: 0.9, total_carbohydrates: 9.6, dietary_fiber: 2.8, sugars: 4.7, cholesterol: 0, sodium: 55, potassium: 320, vitamin_c: 5.9, calcium: 33, iron: 0.3, vitamin_a: 835 },
  'spinach': { calories: 23, total_fat: 0.4, saturated_fat: 0.1, protein: 2.9, total_carbohydrates: 3.6, dietary_fiber: 2.2, cholesterol: 0, sodium: 79, potassium: 558, vitamin_c: 28.1, calcium: 99, iron: 2.7, vitamin_a: 52 },
  'broccoli': { calories: 34, total_fat: 0.4, saturated_fat: 0.1, protein: 2.8, total_carbohydrates: 7, dietary_fiber: 2.6, sugars: 1.7, cholesterol: 0, sodium: 33, potassium: 316, vitamin_c: 89.2, calcium: 47, iron: 0.7, vitamin_a: 31 },
  'bell pepper': { calories: 31, total_fat: 0.3, saturated_fat: 0.1, protein: 1, total_carbohydrates: 6, dietary_fiber: 2.1, sugars: 4.2, cholesterol: 0, sodium: 4, potassium: 211, vitamin_c: 127.7, calcium: 7, iron: 0.4, vitamin_a: 157 },
  'mushrooms': { calories: 22, total_fat: 0.3, saturated_fat: 0, protein: 3.1, total_carbohydrates: 3.3, dietary_fiber: 1, cholesterol: 0, sodium: 5, potassium: 318, vitamin_c: 2.1, calcium: 3, iron: 0.5, vitamin_a: 0 },
  'asparagus': { calories: 20, total_fat: 0.1, saturated_fat: 0.1, protein: 2.2, total_carbohydrates: 3.9, dietary_fiber: 2.1, cholesterol: 0, sodium: 2, potassium: 202, vitamin_c: 5.6, calcium: 24, iron: 2.1, vitamin_a: 38 },
  'avocado': { calories: 160, total_fat: 15, saturated_fat: 2.1, protein: 2, total_carbohydrates: 9, dietary_fiber: 7, sugars: 0.7, cholesterol: 0, sodium: 7, potassium: 485, vitamin_c: 10, calcium: 12, iron: 0.6, vitamin_a: 7 },
  'zucchini': { calories: 17, total_fat: 0.3, saturated_fat: 0.1, protein: 1.2, total_carbohydrates: 3.1, dietary_fiber: 1, sugars: 2.5, cholesterol: 0, sodium: 8, potassium: 261, vitamin_c: 17.9, calcium: 16, iron: 0.4, vitamin_a: 20 },
  'eggplant': { calories: 25, total_fat: 0.2, saturated_fat: 0, protein: 1, total_carbohydrates: 6, dietary_fiber: 3, sugars: 3.5, cholesterol: 0, sodium: 2, potassium: 229, vitamin_c: 2.2, calcium: 24, iron: 0.2, vitamin_a: 1 },
  
  // Fruits
  'apples': { calories: 52, total_fat: 0.2, saturated_fat: 0, protein: 0.3, total_carbohydrates: 14, dietary_fiber: 2.4, sugars: 10, cholesterol: 0, sodium: 1, potassium: 107, vitamin_c: 4.6, calcium: 6, iron: 0.1, vitamin_a: 3 },
  'banana': { calories: 89, total_fat: 0.3, saturated_fat: 0.1, protein: 1.1, total_carbohydrates: 23, dietary_fiber: 2.6, sugars: 12, cholesterol: 0, sodium: 1, potassium: 358, vitamin_c: 8.7, calcium: 5, iron: 0.3, vitamin_a: 3 },
  'lemon': { calories: 29, total_fat: 0.3, saturated_fat: 0, protein: 1.1, total_carbohydrates: 9.3, dietary_fiber: 2.8, sugars: 2.5, cholesterol: 0, sodium: 2, potassium: 138, vitamin_c: 53, calcium: 26, iron: 0.6, vitamin_a: 1 },
  'lime': { calories: 30, total_fat: 0.2, saturated_fat: 0, protein: 0.7, total_carbohydrates: 10.5, dietary_fiber: 2.8, sugars: 1.7, cholesterol: 0, sodium: 2, potassium: 102, vitamin_c: 29.1, calcium: 33, iron: 0.6, vitamin_a: 2 },
  
  // Legumes
  'chickpeas': { calories: 164, total_fat: 2.6, saturated_fat: 0.3, protein: 8.9, total_carbohydrates: 27, dietary_fiber: 7.6, sugars: 4.8, cholesterol: 0, sodium: 24, potassium: 291, vitamin_c: 1.3, calcium: 49, iron: 2.9, vitamin_a: 3 },
  'lentils': { calories: 116, total_fat: 0.4, saturated_fat: 0.1, protein: 9, total_carbohydrates: 20, dietary_fiber: 7.9, sugars: 1.8, cholesterol: 0, sodium: 2, potassium: 369, vitamin_c: 1.5, calcium: 19, iron: 3.3, vitamin_a: 2 },
  'black beans': { calories: 132, total_fat: 0.5, saturated_fat: 0.1, protein: 8.9, total_carbohydrates: 24, dietary_fiber: 8.7, sugars: 0.3, cholesterol: 0, sodium: 1, potassium: 355, vitamin_c: 0, calcium: 27, iron: 2.1, vitamin_a: 0 },
  
  // Oils & Fats
  'olive oil': { calories: 884, total_fat: 100, saturated_fat: 14, protein: 0, total_carbohydrates: 0, cholesterol: 0, sodium: 2, potassium: 1, vitamin_c: 0, calcium: 1, iron: 0.6, vitamin_a: 0 },
  'vegetable oil': { calories: 884, total_fat: 100, saturated_fat: 11, protein: 0, total_carbohydrates: 0, cholesterol: 0, sodium: 0, potassium: 0, vitamin_c: 0, calcium: 0, iron: 0.1, vitamin_a: 0 },
  'coconut milk': { calories: 230, total_fat: 24, saturated_fat: 21, protein: 2.3, total_carbohydrates: 5.5, dietary_fiber: 2.2, sugars: 3.3, cholesterol: 0, sodium: 15, potassium: 263, vitamin_c: 2.3, calcium: 16, iron: 1.6, vitamin_a: 0 },
  
  // Sauces & Condiments
  'soy sauce': { calories: 53, total_fat: 0, saturated_fat: 0, protein: 8.1, total_carbohydrates: 5, sugars: 1.7, cholesterol: 0, sodium: 5493, potassium: 435, vitamin_c: 0, calcium: 33, iron: 1.4, vitamin_a: 0 },
  'tomato sauce': { calories: 29, total_fat: 0.4, saturated_fat: 0.1, protein: 1.3, total_carbohydrates: 5.3, dietary_fiber: 1.5, sugars: 4.4, cholesterol: 0, sodium: 405, potassium: 364, vitamin_c: 7.9, calcium: 14, iron: 0.6, vitamin_a: 22 },
  'green curry paste': { calories: 150, total_fat: 10, saturated_fat: 6, protein: 2, total_carbohydrates: 15, dietary_fiber: 2, sugars: 8, cholesterol: 0, sodium: 1200, potassium: 200, vitamin_c: 5, calcium: 20, iron: 1, vitamin_a: 10 },
  'mayonnaise': { calories: 680, total_fat: 75, saturated_fat: 12, protein: 1, total_carbohydrates: 0.6, cholesterol: 40, sodium: 635, potassium: 20, vitamin_c: 0, calcium: 8, iron: 0.2, vitamin_a: 4 },
  'ketchup': { calories: 112, total_fat: 0.2, saturated_fat: 0, protein: 1.3, total_carbohydrates: 26, dietary_fiber: 0.3, sugars: 22, cholesterol: 0, sodium: 1004, potassium: 397, vitamin_c: 4.6, calcium: 17, iron: 0.4, vitamin_a: 14 },
  
  // Nuts & Seeds
  'almonds': { calories: 579, total_fat: 49, saturated_fat: 3.8, protein: 21, total_carbohydrates: 22, dietary_fiber: 12.5, sugars: 4.4, cholesterol: 0, sodium: 1, potassium: 733, vitamin_c: 0, calcium: 269, iron: 3.7, vitamin_a: 1 },
  'walnuts': { calories: 654, total_fat: 65, saturated_fat: 6, protein: 15, total_carbohydrates: 14, dietary_fiber: 6.7, sugars: 2.6, cholesterol: 0, sodium: 2, potassium: 441, vitamin_c: 1.3, calcium: 98, iron: 2.9, vitamin_a: 2 },
  'peanuts': { calories: 567, total_fat: 49, saturated_fat: 7, protein: 26, total_carbohydrates: 16, dietary_fiber: 8.5, sugars: 4.7, cholesterol: 0, sodium: 18, potassium: 705, vitamin_c: 0, calcium: 92, iron: 4.6, vitamin_a: 0 },
  
  // Sugars & Sweeteners
  'sugar': { calories: 387, total_fat: 0, saturated_fat: 0, protein: 0, total_carbohydrates: 100, dietary_fiber: 0, sugars: 99.8, cholesterol: 0, sodium: 1, potassium: 2, vitamin_c: 0, calcium: 1, iron: 0.1, vitamin_a: 0 },
  'honey': { calories: 304, total_fat: 0, saturated_fat: 0, protein: 0.3, total_carbohydrates: 82, dietary_fiber: 0.2, sugars: 82.1, cholesterol: 0, sodium: 4, potassium: 52, vitamin_c: 0.5, calcium: 6, iron: 0.4, vitamin_a: 0 },
  'maple syrup': { calories: 260, total_fat: 0.1, saturated_fat: 0, protein: 0, total_carbohydrates: 67, dietary_fiber: 0, sugars: 60.5, cholesterol: 0, sodium: 12, potassium: 212, vitamin_c: 0, calcium: 102, iron: 0.2, vitamin_a: 0 },
  
  // Herbs & Spices
  'basil': { calories: 23, total_fat: 0.6, saturated_fat: 0.1, protein: 3.2, total_carbohydrates: 2.7, dietary_fiber: 1.6, cholesterol: 0, sodium: 4, potassium: 295, vitamin_c: 18, calcium: 177, iron: 3.2, vitamin_a: 264 },
  'thai basil': { calories: 23, total_fat: 0.6, saturated_fat: 0.1, protein: 3.2, total_carbohydrates: 2.7, dietary_fiber: 1.6, cholesterol: 0, sodium: 4, potassium: 295, vitamin_c: 18, calcium: 177, iron: 3.2, vitamin_a: 264 },
  'parsley': { calories: 36, total_fat: 0.8, saturated_fat: 0.1, protein: 3, total_carbohydrates: 6.3, dietary_fiber: 3.3, cholesterol: 0, sodium: 56, potassium: 554, vitamin_c: 133, calcium: 138, iron: 6.2, vitamin_a: 421 },
  'cilantro': { calories: 23, total_fat: 0.5, saturated_fat: 0.1, protein: 2.1, total_carbohydrates: 3.7, dietary_fiber: 2.8, cholesterol: 0, sodium: 46, potassium: 521, vitamin_c: 27, calcium: 67, iron: 1.8, vitamin_a: 337 },
  'oregano': { calories: 265, total_fat: 4.3, saturated_fat: 1.6, protein: 9, total_carbohydrates: 69, dietary_fiber: 42.5, cholesterol: 0, sodium: 25, potassium: 1260, vitamin_c: 50, calcium: 1597, iron: 36.8, vitamin_a: 1701 },
  'black pepper': { calories: 251, total_fat: 3.3, saturated_fat: 1.4, protein: 10, total_carbohydrates: 64, dietary_fiber: 25.3, cholesterol: 0, sodium: 20, potassium: 1329, vitamin_c: 0, calcium: 443, iron: 9.7, vitamin_a: 27 },
  'salt': { calories: 0, total_fat: 0, saturated_fat: 0, protein: 0, total_carbohydrates: 0, cholesterol: 0, sodium: 38758, potassium: 8, vitamin_c: 0, calcium: 24, iron: 0.3, vitamin_a: 0 },
  
  // Seafood
  'shrimp': { calories: 99, total_fat: 0.3, saturated_fat: 0.1, protein: 24, total_carbohydrates: 0.2, cholesterol: 189, sodium: 111, potassium: 259, vitamin_c: 0, calcium: 52, iron: 0.5, vitamin_a: 54 },
  'cod': { calories: 82, total_fat: 0.7, saturated_fat: 0.1, protein: 18, total_carbohydrates: 0, cholesterol: 43, sodium: 54, potassium: 413, vitamin_c: 1, calcium: 16, iron: 0.4, vitamin_a: 12 },
  'tuna': { calories: 132, total_fat: 1, saturated_fat: 0.2, protein: 28, total_carbohydrates: 0, cholesterol: 60, sodium: 47, potassium: 527, vitamin_c: 0, calcium: 17, iron: 1, vitamin_a: 49 },
}

// Helper to match ingredient name to database
export function findIngredientNutrition(name: string): Partial<Nutrition> | null {
  const normalizedName = name.toLowerCase().trim()
  
  // Direct match
  if (ingredientNutritionDB[normalizedName]) {
    return ingredientNutritionDB[normalizedName] as Partial<Nutrition>
  }
  
  // Partial match - check if any key is contained in the name
  for (const [key, nutrition] of Object.entries(ingredientNutritionDB)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return nutrition as Partial<Nutrition>
    }
  }
  
  return null
}

// Convert unit to grams
export function convertToGrams(quantity: number, unit: string): number {
  const unitConversions: Record<string, number> = {
    'g': 1,
    'gram': 1,
    'grams': 1,
    'kg': 1000,
    'oz': 28.35,
    'ounce': 28.35,
    'ounces': 28.35,
    'lbs': 453.59,
    'pound': 453.59,
    'pounds': 453.59,
    'cup': 240,
    'cups': 240,
    'tbsp': 15,
    'tablespoon': 15,
    'tablespoons': 15,
    'tsp': 5,
    'teaspoon': 5,
    'teaspoons': 5,
    'ml': 1, // Assuming water-based for simplicity
    'l': 1000,
    'piece': 100, // Average piece size
    'pieces': 100,
    'whole': 100,
    'clove': 5, // Garlic clove
    'cloves': 5,
    'slice': 30,
    'slices': 30,
  }
  
  const normalizedUnit = unit.toLowerCase().trim()
  const conversion = unitConversions[normalizedUnit] || 100 // Default to 100g if unknown
  
  return quantity * conversion
}

// Primary function: Try LLM first via API route (for client-side), fall back to local database
export async function calculateRecipeNutritionAsync(
  ingredients: Ingredient[],
  servings: number = 1
): Promise<{ nutrition: Nutrition; source: 'llm' | 'database' | 'none'; details?: string[] }> {
  // Generate cache key
  const cacheKey = JSON.stringify({ ingredients, servings })
  
  // Check cache
  const cached = llmCache.get(cacheKey)
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return { nutrition: cached.nutrition, source: 'llm' }
  }
  
  // Try LLM via API route first (client-side safe)
  console.log('[Nutrition] Trying LLM API with ingredients:', ingredients.map(i => i.name))
  
  try {
    const response = await fetch('/api/nutrition', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ingredients, servings }),
    })

    if (response.ok) {
      const llmResult = await response.json()
      console.log('[Nutrition] LLM API result: success')
      
      // Cache the result
      llmCache.set(cacheKey, { nutrition: llmResult.nutrition, timestamp: Date.now() })
      
      const notes = llmResult.details?.notes || []
      const lowConfidenceItems = llmResult.details?.ingredients?.filter((i: { confidence: number }) => i.confidence < 0.7) || []
      
      if (lowConfidenceItems.length > 0) {
        notes.push(`Low confidence for: ${lowConfidenceItems.map((i: { original_name: string }) => i.original_name).join(', ')}`)
      }
      
      return { 
        nutrition: llmResult.nutrition, 
        source: 'llm',
        details: notes
      }
    } else {
      console.error('[Nutrition] LLM API error:', response.status, await response.text())
    }
  } catch (error) {
    console.error('[Nutrition] Error calling LLM API:', error)
  }
  
  // Fallback to local database
  console.log('[Nutrition] Falling back to local database')
  const localNutrition = calculateRecipeNutritionLocal(ingredients, servings)
  const unmatched = getUnmatchedIngredients(ingredients)
  
  return {
    nutrition: localNutrition,
    source: unmatched.length === 0 ? 'database' : 'none',
    details: unmatched.length > 0 ? [`Unknown ingredients: ${unmatched.join(', ')}`] : undefined
  }
}

// Synchronous fallback using local database only (for non-async contexts)
export function calculateRecipeNutrition(
  ingredients: Ingredient[],
  servings: number = 1
): Nutrition {
  return calculateRecipeNutritionLocal(ingredients, servings)
}

// Local calculation (fallback when LLM fails)
function calculateRecipeNutritionLocal(
  ingredients: Ingredient[],
  servings: number = 1
): Nutrition {
  if (!ingredients || ingredients.length === 0) {
    return getDefaultNutrition()
  }
  
  const totals: Nutrition = getDefaultNutrition()
  let hasAnyData = false
  
  for (const ingredient of ingredients) {
    if (!ingredient.name || ingredient.quantity <= 0) continue
    
    const nutritionPer100g = findIngredientNutrition(ingredient.name)
    if (!nutritionPer100g) continue
    
    hasAnyData = true
    const grams = convertToGrams(ingredient.quantity, ingredient.unit)
    const ratio = grams / 100 // Nutrition values are per 100g
    
    // Sum all nutrients
    totals.calories = (totals.calories || 0) + getNutritionValue(nutritionPer100g, 'calories') * ratio
    totals.total_fat = (totals.total_fat || 0) + getNutritionValue(nutritionPer100g, 'total_fat') * ratio
    totals.saturated_fat = (totals.saturated_fat || 0) + getNutritionValue(nutritionPer100g, 'saturated_fat') * ratio
    totals.polyunsaturated_fat = (totals.polyunsaturated_fat || 0) + getNutritionValue(nutritionPer100g, 'polyunsaturated_fat') * ratio
    totals.monounsaturated_fat = (totals.monounsaturated_fat || 0) + getNutritionValue(nutritionPer100g, 'monounsaturated_fat') * ratio
    totals.trans_fat = (totals.trans_fat || 0) + getNutritionValue(nutritionPer100g, 'trans_fat') * ratio
    totals.cholesterol = (totals.cholesterol || 0) + getNutritionValue(nutritionPer100g, 'cholesterol') * ratio
    totals.sodium = (totals.sodium || 0) + getNutritionValue(nutritionPer100g, 'sodium') * ratio
    totals.potassium = (totals.potassium || 0) + getNutritionValue(nutritionPer100g, 'potassium') * ratio
    totals.total_carbohydrates = (totals.total_carbohydrates || 0) + getNutritionValue(nutritionPer100g, 'total_carbohydrates') * ratio
    totals.dietary_fiber = (totals.dietary_fiber || 0) + getNutritionValue(nutritionPer100g, 'dietary_fiber') * ratio
    totals.sugars = (totals.sugars || 0) + getNutritionValue(nutritionPer100g, 'sugars') * ratio
    totals.added_sugars = (totals.added_sugars || 0) + getNutritionValue(nutritionPer100g, 'added_sugars') * ratio
    totals.sugar_alcohols = (totals.sugar_alcohols || 0) + getNutritionValue(nutritionPer100g, 'sugar_alcohols') * ratio
    totals.protein = (totals.protein || 0) + getNutritionValue(nutritionPer100g, 'protein') * ratio
    totals.vitamin_a = (totals.vitamin_a || 0) + getNutritionValue(nutritionPer100g, 'vitamin_a') * ratio
    totals.vitamin_c = (totals.vitamin_c || 0) + getNutritionValue(nutritionPer100g, 'vitamin_c') * ratio
    totals.calcium = (totals.calcium || 0) + getNutritionValue(nutritionPer100g, 'calcium') * ratio
    totals.iron = (totals.iron || 0) + getNutritionValue(nutritionPer100g, 'iron') * ratio
    totals.vitamin_d = (totals.vitamin_d || 0) + getNutritionValue(nutritionPer100g, 'vitamin_d') * ratio
  }
  
  if (!hasAnyData) {
    return getDefaultNutrition()
  }
  
  // Divide by number of servings to get per-serving values
  if (servings > 1) {
    for (const key of Object.keys(totals) as (keyof Nutrition)[]) {
      if (key === 'estimated_fields') continue
      if (totals[key] !== null && typeof totals[key] === 'number') {
        totals[key] = Math.round(((totals[key] as number) / servings) * 10) / 10
      }
    }
  } else {
    // Round to 1 decimal place
    for (const key of Object.keys(totals) as (keyof Nutrition)[]) {
      if (key === 'estimated_fields') continue
      if (totals[key] !== null && typeof totals[key] === 'number') {
        totals[key] = Math.round((totals[key] as number) * 10) / 10
      }
    }
  }
  
  return totals
}

function getDefaultNutrition(): Nutrition {
  return {
    calories: null,
    total_fat: null,
    saturated_fat: null,
    polyunsaturated_fat: null,
    monounsaturated_fat: null,
    trans_fat: null,
    cholesterol: null,
    sodium: null,
    potassium: null,
    total_carbohydrates: null,
    dietary_fiber: null,
    sugars: null,
    added_sugars: null,
    sugar_alcohols: null,
    protein: null,
    vitamin_a: null,
    vitamin_c: null,
    calcium: null,
    iron: null,
    vitamin_d: null,
    estimated_fields: [],
  }
}

// Helper to safely get numeric value from partial nutrition
function getNutritionValue(nutrition: Partial<Nutrition>, key: keyof Nutrition): number {
  const value = nutrition[key]
  return typeof value === 'number' ? value : 0
}

// Check if ingredient has nutrition data available
export function hasNutritionData(name: string): boolean {
  return findIngredientNutrition(name) !== null
}

// Get list of ingredients without nutrition data
export function getUnmatchedIngredients(ingredients: Ingredient[]): string[] {
  return ingredients
    .filter(ing => !hasNutritionData(ing.name))
    .map(ing => ing.name)
}
