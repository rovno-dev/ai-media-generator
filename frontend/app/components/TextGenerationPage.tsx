'use client'

import React, { useState, useEffect } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Typography,
  Stack,
  Paper,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useMediaContext, TextVariant } from '@/app/context/MediaContext'

export default function TextGenerationPage() {
  const router = useRouter()
  const { currentFormData, setTextVariants, selectText, selectedText, selectedImage } = useMediaContext()

  const [textVariants, setLocalTextVariants] = useState<TextVariant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // If no image selected, redirect back
    if (!selectedImage) {
      router.push('/generate')
      return
    }

    generateTextVariants()
  }, [])

  const generateTextVariants = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/text-generation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: currentFormData?.textPrompt || 'Generate a creative marketing text',
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate text variants')
      }

      const data = await response.json()
      console.log('[v0] Generated text variants:', data)

      const variants = data.variants || []
      setLocalTextVariants(variants)
      setTextVariants(variants)

      if (variants.length > 0) {
        selectText(variants[0])
      }
    } catch (err) {
      console.error('[v0] Text generation error:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate text')
    } finally {
      setLoading(false)
    }
  }

  const handleTextSelect = (variant: TextVariant) => {
    selectText(variant)
  }

  const handleProceed = () => {
    if (selectedText) {
      router.push('/positioning')
    }
  }

  const handleRegenerate = () => {
    generateTextVariants()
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
          <Typography sx={{ color: '#b0bec5' }}>Generating text with GigaChat...</Typography>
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
              Make sure your GigaChat API is properly configured with the GIGACHAT_API_KEY environment variable.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="outlined"
                onClick={() => router.push('/generate')}
                sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
              >
                Back to Images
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
      <Box sx={{ maxWidth: 900, mx: 'auto' }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1, color: '#00d4ff' }}>
            Text Variants
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0bec5' }}>
            Choose the text variant you want to use on your image
          </Typography>
        </Box>

        {/* Text Variants */}
        <Stack spacing={2} sx={{ mb: 4 }}>
          {textVariants.map((variant, idx) => (
            <Paper
              key={variant.id}
              onClick={() => handleTextSelect(variant)}
              sx={{
                p: 3,
                backgroundColor: selectedText?.id === variant.id ? '#1e3a5f' : '#111835',
                borderLeft: selectedText?.id === variant.id 
                  ? '4px solid #00d4ff'
                  : '4px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.3s',
                '&:hover': {
                  backgroundColor: '#1e3a5f',
                  borderLeftColor: '#00d4ff',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography
                  sx={{
                    width: 40,
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: '#00d4ff',
                    color: '#000',
                    borderRadius: '50%',
                    fontWeight: 'bold',
                  }}
                >
                  {idx + 1}
                </Typography>
                <Typography sx={{ color: '#fff', fontSize: '1.1rem', flex: 1 }}>
                  {variant.text}
                </Typography>
                {selectedText?.id === variant.id && (
                  <Typography sx={{ color: '#00d4ff', fontWeight: 'bold' }}>
                    Selected
                  </Typography>
                )}
              </Box>
            </Paper>
          ))}
        </Stack>

        {/* Preview of selected image */}
        {selectedImage && (
          <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid', mb: 4 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                Preview Image
              </Typography>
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
                  src={selectedImage.url || "/placeholder.svg"}
                  alt="Selected"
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
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'center' }}>
          <Button
            variant="outlined"
            onClick={() => router.push('/generate')}
            sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
          >
            Back to Images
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
            disabled={!selectedText}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
            }}
          >
            Choose Position
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
