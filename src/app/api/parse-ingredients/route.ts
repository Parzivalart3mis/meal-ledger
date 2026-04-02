import { NextRequest, NextResponse } from 'next/server'
import { parseBulkIngredientsWithAI } from '@/lib/llm-nutrition'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bulkText } = body

    console.log('[API /parse-ingredients] Received request:', { bulkText: bulkText?.substring(0, 100) })

    if (!bulkText || typeof bulkText !== 'string') {
      return NextResponse.json(
        { error: 'Invalid bulk text' },
        { status: 400 }
      )
    }

    const result = await parseBulkIngredientsWithAI(bulkText)

    if (!result) {
      console.error('[API /parse-ingredients] parseBulkIngredientsWithAI returned null')
      return NextResponse.json(
        { error: 'Failed to parse ingredients' },
        { status: 500 }
      )
    }

    console.log('[API /parse-ingredients] Success:', result.length, 'ingredients')
    return NextResponse.json({ ingredients: result })
  } catch (error) {
    console.error('[API /parse-ingredients] Error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: String(error) },
      { status: 500 }
    )
  }
}
