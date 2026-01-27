'use client'

import React, { useRef, useEffect, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useMediaContext } from '@/app/context/MediaContext'
import { Download } from 'lucide-react'

export default function CompositionPage() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { selectedImage, selectedText, textPosition, currentFormData, addToHistory } = useMediaContext()

  const [composedImageUrl, setComposedImageUrl] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successDialog, setSuccessDialog] = useState(false)
  const [downloadUrl, setDownloadUrl] = useState<string>('')

  useEffect(() => {
    if (!selectedImage || !selectedText) {
      router.push('/positioning')
      return
    }

    composeImage()
  }, [selectedImage, selectedText, textPosition])

  const composeImage = async () => {
    setLoading(true)
    setError(null)

    try {
      const canvas = canvasRef.current
      if (!canvas) return

      // Load the image
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        // Set canvas size to match image
        canvas.width = img.width
        canvas.height = img.height

        // Draw the image
        ctx.drawImage(img, 0, 0)

        // Get position coordinates
        const positionMap: Record<string, { x: number; y: number }> = {
          'top-left': { x: 0.1, y: 0.1 },
          'top-center': { x: 0.5, y: 0.1 },
          'top-right': { x: 0.9, y: 0.1 },
          'center-left': { x: 0.1, y: 0.5 },
          'center': { x: 0.5, y: 0.5 },
          'center-right': { x: 0.9, y: 0.5 },
          'bottom-left': { x: 0.1, y: 0.9 },
          'bottom-center': { x: 0.5, y: 0.9 },
          'bottom-right': { x: 0.9, y: 0.9 },
        }

        const pos = positionMap[textPosition] || { x: 0.5, y: 0.5 }
        const x = canvas.width * pos.x
        const y = canvas.height * pos.y

        // Draw gradient background for text
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(canvas.width, canvas.height) / 2)
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.5)')
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')

        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // Draw text with shadow
        const fontSize = Math.floor(canvas.width / 15)
        ctx.font = `bold ${fontSize}px 'Geist', sans-serif`
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
        ctx.fillText(selectedText.text, x + 2, y + 2)

        // Main text
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
        ctx.fillText(selectedText.text, x, y)

        // Get the composed image
        const dataUrl = canvas.toDataURL('image/png')
        setComposedImageUrl(dataUrl)
        console.log('[v0] Image composed successfully')
      }

      img.onerror = () => {
        setError('Failed to load image. Please try again.')
      }

      img.src = selectedImage.url
    } catch (err) {
      console.error('[v0] Composition error:', err)
      setError('Failed to compose image')
    } finally {
      setLoading(false)
    }
  }

  const handleUploadAndDownload = async () => {
    if (!composedImageUrl) return

    setUploading(true)
    setError(null)

    try {
      // Upload to S3
      const fileName = `media-${Date.now()}.png`
      
      const uploadResponse = await fetch('/api/upload-s3', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageData: composedImageUrl,
          fileName,
        }),
      })

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload image')
      }

      const uploadData = await uploadResponse.json()
      const s3Url = uploadData.url

      // Add to history
      const finalResult = {
        id: `result-${Date.now()}`,
        image: selectedImage.url,
        text: selectedText.text,
        textPosition,
        finalImageUrl: s3Url,
        timestamp: Date.now(),
        originalPrompt: currentFormData?.composition || '',
      }

      addToHistory(finalResult)
      setDownloadUrl(s3Url)
      setSuccessDialog(true)

      // Download the image
      const link = document.createElement('a')
      link.href = composedImageUrl
      link.download = fileName
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      console.error('[v0] Upload error:', err)
      setError(err instanceof Error ? err.message : 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  const handleNewProject = () => {
    router.push('/')
  }

  const handleViewResults = () => {
    router.push('/results')
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #0a0e27 0%, #111835 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress sx={{ color: '#00d4ff' }} />
          <Typography sx={{ color: '#b0bec5' }}>Composing final image...</Typography>
        </Stack>
      </Box>
    )
  }

  if (error) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #0a0e27 0%, #111835 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        }}
      >
        <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
          <CardContent>
            <Typography color="error" sx={{ mb: 2 }}>
              Error: {error}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => router.push('/positioning')}
                sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
              >
                Back
              </Button>
              <Button
                variant="contained"
                onClick={composeImage}
                sx={{
                  background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
                  color: '#000',
                }}
              >
                Try Again
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0e27 0%, #111835 100%)',
        py: 4,
        px: 2,
      }}
    >
      <Box sx={{ maxWidth: 900, mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: '#00d4ff' }}>
            Final Composition
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0bec5' }}>
            Your image is ready. Download and save it to your device.
          </Typography>
        </Box>

        {/* Composed Image Preview */}
        <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid', mb: 4 }}>
          <CardContent>
            {composedImageUrl && (
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  paddingBottom: '100%',
                  overflow: 'hidden',
                  borderRadius: 1,
                }}
              >
                <img
                  src={composedImageUrl || "/placeholder.svg"}
                  alt="Composed"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Details */}
        <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid', mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
              Project Details
            </Typography>
            <Stack spacing={1}>
              <Typography sx={{ color: '#b0bec5' }}>
                <strong>Text:</strong> {selectedText.text}
              </Typography>
              <Typography sx={{ color: '#b0bec5' }}>
                <strong>Position:</strong> {textPosition.replace('-', ' ').toUpperCase()}
              </Typography>
              <Typography sx={{ color: '#b0bec5' }}>
                <strong>Created:</strong> {new Date().toLocaleString()}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => router.push('/positioning')}
            sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
          >
            Back to Positioning
          </Button>
          <Button
            variant="contained"
            onClick={handleUploadAndDownload}
            disabled={uploading}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
              display: 'flex',
              gap: 1,
            }}
          >
            {uploading ? (
              <>
                <CircularProgress size={20} />
                Uploading...
              </>
            ) : (
              <>
                <Download size={20} />
                Download & Save
              </>
            )}
          </Button>
        </Stack>
      </Box>

      {/* Success Dialog */}
      <Dialog open={successDialog} onClose={() => setSuccessDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#111835', color: '#00d4ff' }}>
          Success!
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: '#111835' }}>
          <Box sx={{ py: 2 }}>
            <Typography sx={{ color: '#fff', mb: 2 }}>
              Your image has been created and uploaded successfully!
            </Typography>
            {downloadUrl && (
              <Typography sx={{ color: '#b0bec5', fontSize: '0.9rem' }}>
                URL: {downloadUrl}
              </Typography>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: '#111835', gap: 1 }}>
          <Button
            onClick={handleNewProject}
            sx={{ color: '#00d4ff' }}
          >
            New Project
          </Button>
          <Button
            onClick={handleViewResults}
            variant="contained"
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
            }}
          >
            View Results
          </Button>
        </DialogActions>
      </Dialog>

      {/* Hidden Canvas for composition */}
      <canvas
        ref={canvasRef}
        style={{ display: 'none' }}
      />
    </Box>
  )
}
