import { Nutrition, Ingredient } from '@/types/recipe'

// LLM Provider Configuration
// Priority: Groq > Gemini
// 1. Groq: Fast cloud LLM (primary choice)
// 2. Gemini: Google cloud LLM (secondary choice)

const GROQ_API_KEY = process.env.GROQ_API_KEY
const GROQ_MODEL = 'openai/gpt-oss-120b'
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'

const GEMINI_API_KEY = process.env.GEMINI_API_KEY
const GEMINI_MODEL = 'gemini-2.5-flash'
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`

interface LLMNutritionResponse {
  ingredients: Array<{
    original_name: string
    normalized_name: string
    confidence: number
    nutrition_per_100g: {
      calories: number
      total_fat: number
      saturated_fat: number
      protein: number
      total_carbohydrates: number
      dietary_fiber?: number
      sugars?: number
      cholesterol: number
      sodium: number
      potassium?: number
      vitamin_a?: number
      vitamin_c?: number
      calcium?: number
      iron?: number
      vitamin_d?: number
    }
  }>
  recipe_totals: Nutrition
  notes: string[]
}

// Auto-detect which LLM to use based on environment
// Priority: Groq > Gemini > NIM
function getLLMProvider(): 'groq' | 'gemini' | 'nim' {
  // If Groq API key is set, use it (primary choice)
  if (GROQ_API_KEY) {
    console.log('[LLM] Provider: Groq (API key detected)')
    return 'groq'
  }
  // If Gemini API key is set, use it (secondary choice)
  if (GEMINI_API_KEY) {
    console.log('[LLM] Provider: Gemini (API key detected)')
    return 'gemini'
  }
  // Otherwise default to local NIM
  console.log('[LLM] Provider: NIM (no cloud API keys)')
  return 'nim'
}

export async function calculateNutritionWithLLM(
  ingredients: Ingredient[],
  servings: number = 1
): Promise<{ nutrition: Nutrition; details: LLMNutritionResponse } | null> {
  if (!ingredients || ingredients.length === 0) {
    return null
  }

  const validIngredients = ingredients.filter(ing => ing.name.trim() && ing.quantity > 0)
  if (validIngredients.length === 0) {
    return null
  }

  const provider = getLLMProvider()
  
  try {
    if (provider === 'groq') {
      return await calculateWithGroq(validIngredients, servings)
    } else {
      return await calculateWithGemini(validIngredients, servings)
    }
  } catch (error) {
    console.error(`Error calling ${provider} API:`, error)
    return null
  }
}

async function calculateWithGroq(
  ingredients: Ingredient[],
  servings: number
): Promise<{ nutrition: Nutrition; details: LLMNutritionResponse } | null> {
  if (!GROQ_API_KEY) {
    console.error('[LLM] GROQ_API_KEY not set')
    return null
  }

  const prompt = buildNutritionPrompt(ingredients, servings)
  console.log('[LLM] Calling Groq API...')

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are a precise nutrition calculation API. Your task is to:
1. Parse ingredient names and normalize them (handle synonyms, translations, regional names)
2. Look up accurate nutrition values per 100g for each ingredient
3. Calculate total nutrition based on quantities and units provided
4. Return ONLY valid JSON matching the specified schema

Important: 
- Accept ingredient names in any language (Hindi, Spanish, etc.) and normalize to English
- Common examples: "chawal" = "rice", "atta" = "whole wheat flour", "dal" = "lentils"
- Use standard USDA nutrition database values
- Be precise with calculations
- Always return valid JSON, no markdown formatting`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.1,
      max_tokens: 4000,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('[LLM] Groq API error:', response.status, errorText)
    return null
  }

  const data = await response.json()
  console.log('[LLM] Groq raw response:', JSON.stringify(data).substring(0, 200))
  
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    console.error('[LLM] Empty content from Groq, retrying once...')
    // Retry once
    const retryResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: 'system',
            content: `You are a precise nutrition calculation API. Return valid JSON only.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.1,
        max_tokens: 4000,
      }),
    })
    
    if (!retryResponse.ok) {
      console.error('[LLM] Groq retry failed:', retryResponse.status)
      return null
    }
    
    const retryData = await retryResponse.json()
    const retryContent = retryData.choices?.[0]?.message?.content
    
    if (!retryContent) {
      console.error('[LLM] Empty content from Groq after retry')
      return null
    }
    
    return parseLLMResponse(retryContent)
  }
  
  console.log('[LLM] Groq content:', content.substring(0, 300))

  return parseLLMResponse(content)
}

async function calculateWithGemini(
  ingredients: Ingredient[],
  servings: number
): Promise<{ nutrition: Nutrition; details: LLMNutritionResponse } | null> {
  if (!GEMINI_API_KEY) {
    console.error('[LLM] GEMINI_API_KEY not set')
    return null
  }

  const prompt = buildNutritionPrompt(ingredients, servings)
  console.log('[LLM] Calling Gemini API...')
  
  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are a precise nutrition calculation API. Your task is to:
1. Parse ingredient names and normalize them (handle synonyms, translations, regional names)
2. Look up accurate nutrition values per 100g for each ingredient
3. Calculate total nutrition based on quantities and units provided
4. Return ONLY valid JSON matching the specified schema

Important: 
- Accept ingredient names in any language (Hindi, Spanish, etc.) and normalize to English
- Common examples: "chawal" = "rice", "atta" = "whole wheat flour", "dal" = "lentils"
- Use standard USDA nutrition database values
- Be precise with calculations
- Always return valid JSON, no markdown formatting

${prompt}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2000,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    const errorData = JSON.parse(errorText)
    
    // Handle rate limit (429) specifically
    if (response.status === 429) {
      const retryAfter = errorData.error?.details?.find((d: any) => d['@type']?.includes('RetryInfo'))?.retryDelay || '60s'
      console.error(`[LLM] Rate limit exceeded. Retry after: ${retryAfter}`)
      // Return a special marker for rate limit
      return { rateLimited: true, retryAfter } as any
    }
    
    console.error('[LLM] Gemini API error:', response.status, errorText)
    return null
  }

  const data = await response.json()
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  
  if (!content) {
    console.error('Empty response from Gemini')
    return null
  }

  return parseLLMResponse(content)
}

function parseLLMResponse(content: string): { nutrition: Nutrition; details: LLMNutritionResponse } | null {
  try {
    let parsed: any
    try {
      parsed = JSON.parse(content)
    } catch (e) {
      // Try to extract JSON from markdown if present
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1])
      } else {
        // Try to find any JSON object in the response
        const jsonObjectMatch = content.match(/\{[\s\S]*\}/)
        if (jsonObjectMatch) {
          parsed = JSON.parse(jsonObjectMatch[0])
        } else {
          throw e
        }
      }
    }
    
    console.log('[LLM] Parsed response keys:', Object.keys(parsed))
    
    // Handle case where response is just an array of ingredients
    if (Array.isArray(parsed)) {
      console.log('[LLM] Response is array, wrapping in object')
      parsed = { ingredients: parsed }
    }
    
    // Validate response structure
    if (!parsed.ingredients || !Array.isArray(parsed.ingredients)) {
      console.error('[LLM] Invalid response: missing ingredients array')
      return null
    }
    
    // If recipe_totals is missing but we have ingredients, calculate totals
    if (!parsed.recipe_totals) {
      console.log('[LLM] Missing recipe_totals, calculating from ingredients')
      // Calculate simple totals from ingredients
      const totals: any = {
        calories: 0, total_fat: 0, saturated_fat: 0, protein: 0,
        total_carbohydrates: 0, cholesterol: 0, sodium: 0
      }
      
      for (const ing of parsed.ingredients) {
        if (ing.nutrition_per_100g) {
          totals.calories += ing.nutrition_per_100g.calories || 0
          totals.total_fat += ing.nutrition_per_100g.total_fat || 0
          totals.saturated_fat += ing.nutrition_per_100g.saturated_fat || 0
          totals.protein += ing.nutrition_per_100g.protein || 0
          totals.total_carbohydrates += ing.nutrition_per_100g.total_carbohydrates || 0
          totals.cholesterol += ing.nutrition_per_100g.cholesterol || 0
          totals.sodium += ing.nutrition_per_100g.sodium || 0
        }
      }
      
      parsed.recipe_totals = totals
    }

    return { nutrition: parsed.recipe_totals, details: parsed }
  } catch (error) {
    console.error('[LLM] Error parsing response:', error)
    console.error('[LLM] Raw content:', content.substring(0, 500))
    return null
  }
}

function buildNutritionPrompt(ingredients: Ingredient[], servings: number): string {
  const ingredientsList = ingredients.map(ing => 
    `- ${ing.name}: ${ing.quantity} ${ing.unit}`
  ).join('\n')

  return `Calculate complete nutrition information for this recipe.

Ingredients:
${ingredientsList}

Servings: ${servings}

For each ingredient:
1. Normalize the name (handle translations, synonyms, regional names)
2. Provide nutrition per 100g
3. Note your confidence level (0-1)

Then calculate totals per serving.

Return this exact JSON structure:
{
  "ingredients": [
    {
      "original_name": "chawal",
      "normalized_name": "rice",
      "confidence": 0.95,
      "nutrition_per_100g": {
        "calories": 130,
        "total_fat": 0.3,
        "saturated_fat": 0.1,
        "protein": 2.7,
        "total_carbohydrates": 28,
        "dietary_fiber": 0.4,
        "sugars": 0.1,
        "cholesterol": 0,
        "sodium": 1,
        "potassium": 35,
        "vitamin_a": 0,
        "vitamin_c": 0,
        "calcium": 10,
        "iron": 0.2,
        "vitamin_d": 0
      }
    }
  ],
  "recipe_totals": {
    "calories": 650,
    "total_fat": 1.5,
    "saturated_fat": 0.5,
    "polyunsaturated_fat": null,
    "monounsaturated_fat": null,
    "trans_fat": null,
    "cholesterol": 0,
    "sodium": 5,
    "potassium": 175,
    "total_carbohydrates": 140,
    "dietary_fiber": 2,
    "sugars": 0.5,
    "added_sugars": null,
    "sugar_alcohols": null,
    "protein": 13.5,
    "vitamin_a": 0,
    "vitamin_c": 0,
    "calcium": 50,
    "iron": 1,
    "vitamin_d": 0,
    "estimated_fields": ["vitamin_a", "vitamin_c", "vitamin_d"]
  },
  "notes": ["Rice was identified from Hindi 'chawal'", "Low confidence items used generic values"]
}`
}

// Normalize single ingredient name using LLM (for autocomplete/search)
export async function normalizeIngredientName(name: string): Promise<{ 
  normalized: string; 
  confidence: number;
  category?: string;
} | null> {
  if (!name.trim()) return null

  const provider = getLLMProvider()

  try {
    if (provider === 'groq') {
      return await normalizeWithGroq(name)
    } else {
      return await normalizeWithGemini(name)
    }
  } catch (error) {
    console.error(`Error normalizing ingredient with ${provider}:`, error)
    return null
  }
}

async function normalizeWithGroq(name: string): Promise<{ normalized: string; confidence: number; category?: string } | null> {
  if (!GROQ_API_KEY) return null

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You normalize ingredient names. Given any input (including non-English names, slang, abbreviations), return the standard English ingredient name as JSON with normalized name, confidence (0-1), and category.'
        },
        {
          role: 'user',
          content: `Normalize this ingredient: "${name}"`
        }
      ],
      temperature: 0.1,
      max_tokens: 200,
      response_format: { type: 'json_object' },
    }),
  })

  if (!response.ok) return null

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content
  if (!content) return null

  return parseNormalizationResponse(content)
}

async function normalizeWithGemini(name: string): Promise<{ normalized: string; confidence: number; category?: string } | null> {
  if (!GEMINI_API_KEY) return null

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Normalize this ingredient name to standard English. Given any input (including non-English names, slang, abbreviations), return the standard English ingredient name.

Ingredient: "${name}"

Return ONLY JSON:
{
  "original": "${name}",
  "normalized": "standard english name",
  "confidence": 0.95,
  "category": "grain/protein/vegetable/etc"
}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 200,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) return null

  const data = await response.json()
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  if (!content) return null

  return parseNormalizationResponse(content)
}

function parseNormalizationResponse(content: string): { normalized: string; confidence: number; category?: string } | null {
  try {
    let parsed: { normalized: string; confidence: number; category?: string }
    try {
      parsed = JSON.parse(content)
    } catch (e) {
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1])
      } else {
        throw e
      }
    }
    
    return {
      normalized: parsed.normalized,
      confidence: parsed.confidence,
      category: parsed.category,
    }
  } catch (error) {
    console.error('Error parsing normalization response:', error)
    return null
  }
}

// Parse bulk ingredients from free-form text using AI
export async function parseBulkIngredientsWithAI(bulkText: string): Promise<Ingredient[] | null> {
  if (!bulkText.trim()) return null

  const provider = getLLMProvider()
  
  try {
    if (provider === 'groq') {
      return await parseBulkWithGroq(bulkText)
    } else {
      return await parseBulkWithGemini(bulkText)
    }
  } catch (error) {
    console.error(`[LLM] Error parsing bulk ingredients with ${provider}:`, error)
    return null
  }
}

async function parseBulkWithGroq(bulkText: string): Promise<Ingredient[] | null> {
  if (!GROQ_API_KEY) {
    console.error('[LLM] GROQ_API_KEY not set')
    return null
  }

  console.log('[LLM] Calling Groq for bulk ingredient parsing...')

  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        {
          role: 'system',
          content: `You are an ingredient parsing API. Parse free-form ingredient text into structured data.

Extract for each ingredient:
- name: the ingredient name (normalize to standard English)
- quantity: numeric amount (can be decimal, set to 0 if not specified)
- unit: unit of measurement (empty string if not specified, or common units like g, kg, ml, l, cup, tbsp, tsp, oz, lb, piece, clove, pinch, bunch, can, etc.)

Handle various formats like:
- "2 L milk" → name: "milk", quantity: 2, unit: "L"
- "3 large onions, sliced" → name: "large onions, sliced", quantity: 3, unit: ""
- "1/2 cup sugar" → name: "sugar", quantity: 0.5, unit: "cup"
- "pinch of salt" → name: "salt", quantity: 1, unit: "pinch"
- "500g flour" → name: "flour", quantity: 500, unit: "g"
- "2-3 cloves garlic" → name: "garlic", quantity: 2.5, unit: "clove"

Return ONLY valid JSON array.`
        },
        {
          role: 'user',
          content: `Parse these ingredients into structured format:\n${bulkText}`
        }
      ],
      temperature: 0.1,
      max_tokens: 2000,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('[LLM] Groq API error:', response.status, errorText)
    return null
  }

  const data = await response.json()
  const content = data.choices?.[0]?.message?.content

  if (!content) {
    console.error('[LLM] Empty content from Groq')
    return null
  }

  return parseBulkIngredientsResponse(content)
}

async function parseBulkWithGemini(bulkText: string): Promise<Ingredient[] | null> {
  if (!GEMINI_API_KEY) {
    console.error('[LLM] GEMINI_API_KEY not set')
    return null
  }

  console.log('[LLM] Calling Gemini for bulk ingredient parsing...')

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Parse these ingredients into structured format. Extract name, quantity, and unit for each ingredient.

Input:
${bulkText}

Return ONLY JSON array like:
[
  {"name": "milk", "quantity": 2, "unit": "L"},
  {"name": "large onions, sliced", "quantity": 3, "unit": ""}
]

Handle various formats including fractions (1/2), ranges (2-3), and descriptions.`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 2000,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error('[LLM] Gemini API error:', response.status, errorText)
    return null
  }

  const data = await response.json()
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text
  
  if (!content) {
    console.error('Empty response from Gemini')
    return null
  }

  return parseBulkIngredientsResponse(content)
}

function parseBulkIngredientsResponse(content: string): Ingredient[] | null {
  try {
    let parsed: any
    try {
      parsed = JSON.parse(content)
    } catch (e) {
      // Try to extract JSON from markdown if present
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[1])
      } else {
        // Try to find any JSON array in the response
        const jsonArrayMatch = content.match(/\[[\s\S]*\]/)
        if (jsonArrayMatch) {
          parsed = JSON.parse(jsonArrayMatch[0])
        } else {
          throw e
        }
      }
    }
    
    // Ensure it's an array
    if (!Array.isArray(parsed)) {
      console.error('[LLM] Response is not an array:', parsed)
      return null
    }
    
    // Validate and normalize each ingredient
    const ingredients: Ingredient[] = parsed.map((ing: any) => ({
      name: String(ing.name || ing.ingredient || '').trim(),
      quantity: parseFloat(ing.quantity || ing.amount || ing.qty) || 0,
      unit: String(ing.unit || ing.units || '').toLowerCase().trim(),
    })).filter((ing: Ingredient) => ing.name.length > 0)
    
    return ingredients
  } catch (error) {
    console.error('[LLM] Error parsing bulk ingredients response:', error)
    console.error('[LLM] Raw content:', content.substring(0, 500))
    return null
  }
}
