import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { imageUrl, text, position = 'center', textSize = 40, opacity = 1 } = body

    if (!imageUrl || !text) {
      return NextResponse.json({ error: 'imageUrl and text are required' }, { status: 400 })
    }

    const positionMap: Record<string, { x: number; y: number }> = {
      'top-left': { x: 0.1, y: 0.1 },
      'top-center': { x: 0.5, y: 0.1 },
      'top-right': { x: 0.9, y: 0.1 },
      center: { x: 0.5, y: 0.5 },
      'bottom-center': { x: 0.5, y: 0.9 },
      // добавь остальные по необходимости
    }

    const pos = positionMap[position] || { x: 0.5, y: 0.5 }

    return NextResponse.json({
      success: true,
      composition: { imageUrl, text, position: pos, textSize, opacity },
    })
  } catch (error) {
    console.error('[compose] Error:', error)
    return NextResponse.json({ error: 'Failed to prepare composition' }, { status: 500 })
  }
}