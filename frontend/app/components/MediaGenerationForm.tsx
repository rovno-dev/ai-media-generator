'use client'

import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Stack,
  Typography,
  Chip,
  Grid,
  CircularProgress,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useMediaContext, MediaGenerationData } from '@/app/context/MediaContext'

const ASPECT_RATIOS = [
  { value: '1/1', label: 'Square (1:1) - Telegram' },
  { value: '16/9', label: 'Widescreen (16:9) - Story' },
  { value: '21/9', label: 'Ultrawide (21:9)' },
  { value: 'custom', label: 'Custom' },
]

const GOOGLE_FONTS = [
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Raleway',
  'Poppins',
  'Inter',
  'Playfair Display',
  'Ubuntu',
  'Comfortaa',
]

const COLOR_PRESETS = [
  { name: 'Vibrant', colors: ['#FF006E', '#FB5607', '#FFBE0B', '#8338EC', '#3A86FF'] },
  { name: 'Pastel', colors: ['#FFB3D9', '#FFD3E1', '#C7CEEA', '#B5EAD7', '#FFDDD2'] },
  { name: 'Dark', colors: ['#1a1a1a', '#2d2d2d', '#404040', '#7f8c8d', '#95a5a6'] },
  { name: 'Ocean', colors: ['#001f3f', '#003d5c', '#0051a5', '#0074d9', '#39cccc'] },
  { name: 'Sunset', colors: ['#ffa500', '#ff6347', '#ff1493', '#8b008b', '#4b0082'] },
]

export default function MediaGenerationForm() {
  const router = useRouter()
  const { updateFormData, currentFormData } = useMediaContext()
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState<Partial<MediaGenerationData>>(
    currentFormData || {
      composition: '',
      colorPalette: [],
      fonts: { heading: 'Montserrat', body: 'Open Sans' },
      aspectRatio: '1/1',
      creativity: 'default',
      textPrompt: '',
    }
  )

  const [selectedColors, setSelectedColors] = useState<string[]>(
    formData.colorPalette || []
  )

  const [logoFile, setLogoFile] = useState<File | null>(null)

  const handleColorClick = (color: string) => {
    setSelectedColors(prev =>
      prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
    )
  }

  const handleInputChange = (field: keyof Omit<MediaGenerationData, 'colorPalette' | 'fonts'>) => 
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any) => {
    const value = event.target.value
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleFontChange = (type: 'heading' | 'body') => (event: any) => {
    setFormData(prev => ({
      ...prev,
      fonts: {
        ...prev.fonts!,
        [type]: event.target.value,
      },
    }))
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setLogoFile(file)
      setFormData(prev => ({ ...prev, logo: file }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const finalData: MediaGenerationData = {
        ...formData as MediaGenerationData,
        colorPalette: selectedColors,
        logo: logoFile,
      }

      updateFormData(finalData)
      router.push('/generate')
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setLoading(false)
    }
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
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 2, color: '#00d4ff' }}>
            AI Media Generator
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0bec5' }}>
            Create stunning media with custom styles, colors, and AI-generated text
          </Typography>
        </Box>

        <form onSubmit={handleSubmit}>
          <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
            <CardContent sx={{ p: 4 }}>
              <Stack spacing={4}>
                {/* Image Composition */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    1. Image Composition
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Describe the image composition you want to generate..."
                    value={formData.composition || ''}
                    onChange={handleInputChange('composition')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: '#fff',
                        '& fieldset': {
                          borderColor: '#1e3a5f',
                        },
                      },
                    }}
                  />
                </Box>

                {/* Color Palette */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    2. Color Palette
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    {COLOR_PRESETS.map(preset => (
                      <Box key={preset.name} sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" sx={{ mb: 1, color: '#b0bec5' }}>
                          {preset.name}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                          {preset.colors.map(color => (
                            <Box
                              key={color}
                              onClick={() => handleColorClick(color)}
                              sx={{
                                width: 50,
                                height: 50,
                                backgroundColor: color,
                                border: selectedColors.includes(color)
                                  ? '3px solid #00d4ff'
                                  : '2px solid #1e3a5f',
                                borderRadius: 1,
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                '&:hover': {
                                  transform: 'scale(1.1)',
                                },
                              }}
                              title={color}
                            />
                          ))}
                        </Box>
                      </Box>
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    {selectedColors.map(color => (
                      <Chip
                        key={color}
                        label={color}
                        onDelete={() => handleColorClick(color)}
                        sx={{
                          backgroundColor: color,
                          color: '#000',
                        }}
                      />
                    ))}
                  </Box>
                </Box>

                {/* Logo Upload */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    3. Logotype (Optional)
                  </Typography>
                  <Button
                    component="label"
                    variant="outlined"
                    sx={{
                      borderColor: '#1e3a5f',
                      color: '#00d4ff',
                      '&:hover': {
                        borderColor: '#00d4ff',
                      },
                    }}
                  >
                    Upload Logo
                    <input
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={handleLogoUpload}
                    />
                  </Button>
                  {logoFile && (
                    <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#b0bec5' }}>
                      Selected: {logoFile.name}
                    </Typography>
                  )}
                </Box>

                {/* Fonts */}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Box>
                      <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                        4. Fonts
                      </Typography>
                      <FormControl fullWidth>
                        <InputLabel sx={{ color: '#b0bec5' }}>Heading Font</InputLabel>
                        <Select
                          value={formData.fonts?.heading || 'Montserrat'}
                          onChange={handleFontChange('heading')}
                          label="Heading Font"
                          sx={{
                            color: '#fff',
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: '#1e3a5f',
                            },
                          }}
                        >
                          {GOOGLE_FONTS.map(font => (
                            <MenuItem key={font} value={font}>
                              {font}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel sx={{ color: '#b0bec5' }}>Body Font</InputLabel>
                      <Select
                        value={formData.fonts?.body || 'Open Sans'}
                        onChange={handleFontChange('body')}
                        label="Body Font"
                        sx={{
                          color: '#fff',
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#1e3a5f',
                          },
                        }}
                      >
                        {GOOGLE_FONTS.map(font => (
                          <MenuItem key={font} value={font}>
                            {font}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>

                {/* Aspect Ratio */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    5. Image Aspect Ratio
                  </Typography>
                  <FormControl fullWidth>
                    <Select
                      value={formData.aspectRatio || '1/1'}
                      onChange={handleInputChange('aspectRatio')}
                      sx={{
                        color: '#fff',
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderColor: '#1e3a5f',
                        },
                      }}
                    >
                      {ASPECT_RATIOS.map(ratio => (
                        <MenuItem key={ratio.value} value={ratio.value}>
                          {ratio.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                {/* Creativity Level */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    6. Creativity Level (Temperature)
                  </Typography>
                  <FormControl component="fieldset">
                    <RadioGroup
                      value={formData.creativity || 'default'}
                      onChange={handleInputChange('creativity')}
                    >
                      <FormControlLabel
                        value="default"
                        control={<Radio sx={{ color: '#00d4ff' }} />}
                        label="Default (0.5) - Balanced"
                        sx={{ color: '#fff' }}
                      />
                      <FormControlLabel
                        value="creative"
                        control={<Radio sx={{ color: '#00d4ff' }} />}
                        label="Creative (0.7) - More variation"
                        sx={{ color: '#fff' }}
                      />
                      <FormControlLabel
                        value="high"
                        control={<Radio sx={{ color: '#00d4ff' }} />}
                        label="High (0.9) - Maximum creativity"
                        sx={{ color: '#fff' }}
                      />
                    </RadioGroup>
                  </FormControl>
                </Box>

                {/* Text Prompt for GigaChat */}
                <Box>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    7. Text Prompt for AI
                  </Typography>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    placeholder="Write your prompt for GigaChat to generate text variants..."
                    value={formData.textPrompt || ''}
                    onChange={handleInputChange('textPrompt')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        color: '#fff',
                        '& fieldset': {
                          borderColor: '#1e3a5f',
                        },
                      },
                    }}
                  />
                </Box>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={loading}
                  sx={{
                    background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
                    color: '#000',
                    fontWeight: 'bold',
                    py: 1.5,
                    fontSize: '1.1rem',
                    '&:disabled': {
                      opacity: 0.7,
                    },
                  }}
                >
                  {loading ? (
                    <>
                      <CircularProgress size={20} sx={{ mr: 1 }} />
                      Processing...
                    </>
                  ) : (
                    'Generate Media'
                  )}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </form>
      </Box>
    </Box>
  )
}
