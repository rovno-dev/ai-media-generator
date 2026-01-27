'use client'

import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useMediaContext } from '@/app/context/MediaContext'

interface GeneratedImageData {
  url: string
  data?: string
}

export default function ImageGenerationPage() {
  const router = useRouter()
  const { currentFormData, setGeneratedImages, selectImage, selectedImage } = useMediaContext()

  const [images, setImages] = useState<GeneratedImageData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [previewImage, setPreviewImage] = useState<GeneratedImageData | null>(null)

  useEffect(() => {
    // If no form data, redirect back
    if (!currentFormData?.composition) {
      router.push('/')
      return
    }

    generateImages()
  }, [])

  const generateImages = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(currentFormData),
      })

      if (!response.ok) {
        throw new Error('Failed to generate images')
      }

      const data = await response.json()
      console.log('[v0] Generated images:', data)

      // Convert base64 or URLs to displayable format
      const generatedImages = (data.images || []).map((img: any, idx: number) => ({
        url: typeof img === 'string' ? img : `data:image/png;base64,${img}`,
        data: typeof img === 'string' ? undefined : img,
      }))

      setImages(generatedImages)

      // Convert to GeneratedImage format for context
      const contextImages = generatedImages.map((img: any, idx: number) => ({
        id: `img-${Date.now()}-${idx}`,
        url: img.url,
        prompt: currentFormData.composition || '',
        timestamp: Date.now(),
      }))

      setGeneratedImages(contextImages)
      if (contextImages.length > 0) {
        selectImage(contextImages[0])
      }
    } catch (err) {
      console.error('[v0] Image generation error:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate images')
    } finally {
      setLoading(false)
    }
  }

  const handleImageSelect = (image: GeneratedImageData, idx: number) => {
    if (selectedImage?.id !== `img-${Date.now()}-${idx}`) {
      selectImage({
        id: `img-${Date.now()}-${idx}`,
        url: image.url,
        prompt: currentFormData?.composition || '',
        timestamp: Date.now(),
      })
    }
  }

  const handleProceed = () => {
    if (selectedImage) {
      router.push('/text-generation')
    }
  }

  const handleRegenerate = () => {
    generateImages()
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
          <Typography sx={{ color: '#b0bec5' }}>Generating images with AI...</Typography>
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
            <Typography sx={{ color: '#b0bec5', mb: 3 }}>
              Make sure your Stable Diffusion API is properly configured with STABLE_DIFFUSION_API_URL and STABLE_DIFFUSION_API_KEY environment variables.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => router.push('/')}
                sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
              >
                Back to Form
              </Button>
              <Button
                variant="contained"
                onClick={handleRegenerate}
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
      <Box sx={{ maxWidth: 1200, mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: '#00d4ff' }}>
            Generated Images
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0bec5' }}>
            Select the image you want to use and proceed to text generation
          </Typography>
        </Box>

        {/* Images Grid */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {images.map((image, idx) => (
            <Grid item xs={12} sm={6} md={4} key={idx}>
              <Card
                onClick={() => handleImageSelect(image, idx)}
                sx={{
                  backgroundColor: '#111835',
                  border: selectedImage?.id === `img-${Date.now()}-${idx}` 
                    ? '3px solid #00d4ff'
                    : '1px solid #1e3a5f',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: '#00d4ff',
                    transform: 'scale(1.02)',
                  },
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    paddingBottom: '100%',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={image.url || "/placeholder.svg"}
                    alt={`Generated ${idx + 1}`}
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
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => router.push('/')}
            sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
          >
            Back to Form
          </Button>
          <Button
            variant="contained"
            onClick={handleRegenerate}
            sx={{
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4444 100%)',
              color: '#fff',
            }}
          >
            Regenerate
          </Button>
          <Button
            variant="contained"
            onClick={handleProceed}
            disabled={!selectedImage}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
            }}
          >
            Proceed to Text
          </Button>
        </Stack>
      </Box>

      {/* Image Preview Dialog */}
      <Dialog
        open={!!previewImage}
        onClose={() => setPreviewImage(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogContent sx={{ backgroundColor: '#111835' }}>
          {previewImage && (
            <img
              src={previewImage.url || "/placeholder.svg"}
              alt="Preview"
              style={{ width: '100%', height: 'auto' }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Box>
  )
}
