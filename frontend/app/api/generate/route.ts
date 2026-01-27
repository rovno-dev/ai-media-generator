import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('[generate] Received body:', JSON.stringify(body, null, 2))

    // Извлекаем промпт из того, что реально приходит с фронта
    const rawPrompt = body.composition?.trim() || body.textPrompt?.trim() || body.prompt?.trim()

    if (!rawPrompt) {
      return NextResponse.json(
        { error: 'Промпт не указан (composition / textPrompt / prompt отсутствует)' },
        { status: 400 }
      )
    }

    // Дополнительные параметры (с дефолтами)
    const style = body.style || ''
    const aspectRatio = body.aspectRatio || '1:1'
    const count = Math.min(Number(body.count) || 1, 4) // не больше 4 за раз
    const guidanceLevel = (body.creativity || 'medium').toLowerCase()

    // Преобразуем aspect ratio в ширину/высоту
    let width = 512
    let height = 512
    if (aspectRatio === '16:9') { width = 768; height = 432 }
    if (aspectRatio === '9:16') { width = 432; height = 768 }
    if (aspectRatio === '4:3')  { width = 768; height = 576 }

    // Guidance scale (cfg_scale) в зависимости от уровня креативности
    const cfgMap: Record<string, number> = {
      high: 12.0,
      medium: 7.5,
      creative: 4.0,
      low: 3.0
    }
    const cfgScale = cfgMap[guidanceLevel] || 7.5

    // Получаем настройки из .env
    const sdUrl = process.env.SD_WEBUI_URL
    

    if (!sdUrl) {
      console.error('[generate] SD_WEBUI_URL не задан в .env')
      return NextResponse.json(
        { error: 'SD_WEBUI_URL не задан в .env' },
        { status: 500 }
      )
    }

    console.log('[generate] Используем SD WebUI:', sdUrl)

    // Формируем payload для Automatic1111 API
    const payload = {
      prompt: `${rawPrompt}${style ? `, ${style}` : ''}, detailed, high quality, masterpiece`,
      negative_prompt: 'worst quality, low quality, bad anatomy, watermark, text, signature, blurry, deformed',
      steps: 25,
      width,
      height,
      cfg_scale: cfgScale,
      sampler_name: 'Euler a',          // можно поменять на DPM++ 2M Karras и т.д.
      batch_size: count,
      n_iter: 1,
    }

    // Basic Auth, если задан
    

    const apiResponse = await fetch(`${sdUrl}/sdapi/v1/txt2img`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    })

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text()
      console.error('[generate] Ошибка WebUI:', apiResponse.status, errorText.slice(0, 300))
      return NextResponse.json(
        {
          error: `Ошибка Stable Diffusion WebUI: ${apiResponse.status} ${errorText.slice(0, 100)}`,
        },
        { status: apiResponse.status }
      )
    }

    const data = await apiResponse.json()
    const images = data.images || []

    if (images.length === 0) {
      return NextResponse.json(
        { error: 'WebUI вернул пустой результат (images пустой)' },
        { status: 500 }
      )
    }

    // Преобразуем base64 в data-URL, чтобы фронт мог сразу показать
    const imageUrls = images.map((base64: string) => `data:image/png;base64,${base64}`)

    return NextResponse.json({
      success: true,
      images: imageUrls,
      count: imageUrls.length,
      prompt: rawPrompt,
    })
  } catch (error: any) {
    console.error('[generate] Критическая ошибка:', error.message, error.stack?.slice(0, 300))
    return NextResponse.json(
      {
        error: 'Не удалось обработать запрос на генерацию',
        details: error.message,
      },
      { status: 500 }
    )
  }
}