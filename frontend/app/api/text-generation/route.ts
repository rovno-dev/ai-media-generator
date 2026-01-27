import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt } = body

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
    }

    const credentials = process.env.GIGACHAT_CREDENTIALS
    if (!credentials) {
      return NextResponse.json({ error: 'GIGACHAT_CREDENTIALS not configured in .env' }, { status: 500 })
    }

    console.log('[text-generate] Generating variations for prompt:', prompt)

    // 1. Получаем access_token через OAuth
    const tokenResponse = await axios.post(
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
      new URLSearchParams({
        scope: 'GIGACHAT_API_PERS', // или 'GIGACHAT_API_CORP' для корпоративного
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
          'RqUID': crypto.randomUUID(),
          'Authorization': `Basic ${credentials}`,
        },
      }
    )

    const accessToken = tokenResponse.data?.access_token
    if (!accessToken) {
      throw new Error('Failed to obtain GigaChat access token')
    }

    // 2. Запрос к chat completions
    const chatResponse = await axios.post(
      'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
      {
        model: 'GigaChat', // или 'GigaChat-Pro' / 'GigaChat-Plus'
        messages: [
          {
            role: 'user',
            content: `Придумай ровно 3 коротких, мощных варианта текста на основе промпта: "${prompt}". 
Верни их нумерованным списком:
1. ...
2. ...
3. ...`,
          },
        ],
        temperature: 0.7,
        max_tokens: 200,
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const content = chatResponse.data.choices?.[0]?.message?.content || ''

    // Основной парсинг нумерованного списка (1. текст / 1) текст / 1 текст)
    const variations = content
      .split(/\n/)
      .map((line: string) => line.trim())
      .filter((line: string) => line.match(/^\d+\s*[.)]\s*.+/))
      .map((line: string, idx: number) => ({
        id: `var-${Date.now()}-${idx}`,
        text: line.replace(/^\d+\s*[.)]\s*/, '').trim(),
        source: 'gigachat',
      }))

    // Если основной парсинг не нашёл 3 варианта — fallback
    if (variations.length === 0) {
      console.log('[text-generate] Main parsing failed, using fallback')

      const fallback = content
        .split(/[\n;]/)
        .map((t: string) => t.trim())
        .filter((t: string) => t.length > 5)
        .slice(0, 3)
        .map((t: string, idx: number) => ({
          id: `fallback-${Date.now()}-${idx}`,
          text: t,
          source: 'gigachat-fallback',
        }))

      return NextResponse.json({
        variants: fallback.length > 0 ? fallback : [{ id: 'raw-0', text: content.trim(), source: 'raw' }],
      })
    }

    return NextResponse.json({ variants: variations })
  } catch (error: any) {
    console.error('[text-generate] Error:', error.response?.data || error.message)
    return NextResponse.json(
      { error: 'Failed to generate text variants' },
      { status: 500 }
    )
  }
}