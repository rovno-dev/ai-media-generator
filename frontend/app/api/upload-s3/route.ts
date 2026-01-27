import { NextRequest, NextResponse } from 'next/server'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { imageData, fileName } = body

    if (!imageData || !fileName) {
      return NextResponse.json({ error: 'imageData and fileName required' }, { status: 400 })
    }

    const endpoint = process.env.TIMEWEB_S3_ENDPOINT
    const bucket = process.env.TIMEWEB_S3_BUCKET
    const accessKey = process.env.TIMEWEB_S3_ACCESS_KEY
    const secretKey = process.env.TIMEWEB_S3_SECRET_KEY

    if (!endpoint || !bucket || !accessKey || !secretKey) {
      return NextResponse.json({ error: 'S3 credentials missing' }, { status: 500 })
    }

    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Data, 'base64')

    const s3Client = new S3Client({
      region: 'ru-central1', // или твой регион Timeweb
      endpoint: endpoint,
      credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
      forcePathStyle: true, // важно для Timeweb
    })

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: fileName,
      Body: buffer,
      ContentType: 'image/png',
    })

    await s3Client.send(command)

    const publicUrl = `${endpoint}/${bucket}/${fileName}`

    return NextResponse.json({ success: true, url: publicUrl })
  } catch (error: any) {
    console.error('[upload-s3] Error:', error.message)
    return NextResponse.json({ error: 'Failed to upload to S3' }, { status: 500 })
  }
}