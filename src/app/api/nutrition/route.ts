import { NextRequest, NextResponse } from 'next/server'
import { calculateNutritionWithLLM } from '@/lib/llm-nutrition'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { ingredients, servings = 1 } = body

    console.log('[API /nutrition] Received request:', { ingredients, servings })

    if (!ingredients || !Array.isArray(ingredients)) {
      return NextResponse.json(
        { error: 'Invalid ingredients array' },
        { status: 400 }
      )
    }

    const result = await calculateNutritionWithLLM(ingredients, servings)

    if (!result) {
      console.error('[API /nutrition] calculateNutritionWithLLM returned null')
      return NextResponse.json(
        { error: 'Failed to calculate nutrition' },
        { status: 500 }
      )
    }

    // Check if rate limited
    if ((result as any).rateLimited) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded', 
          rateLimited: true, 
          retryAfter: (result as any).retryAfter 
        },
        { status: 429 }
      )
    }

    console.log('[API /nutrition] Success:', result.nutrition.calories, 'calories')
    return NextResponse.json(result)
  } catch (error) {
    console.error('[API /nutrition] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    )
  }
}
