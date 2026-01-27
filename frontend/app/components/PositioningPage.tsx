'use client'

import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Stack,
  Grid,
  Paper,
  Slider,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useMediaContext } from '@/app/context/MediaContext'

const POSITIONS = [
  { id: 'top-left', label: 'Top Left', x: 0.1, y: 0.1 },
  { id: 'top-center', label: 'Top Center', x: 0.5, y: 0.1 },
  { id: 'top-right', label: 'Top Right', x: 0.9, y: 0.1 },
  { id: 'center-left', label: 'Center Left', x: 0.1, y: 0.5 },
  { id: 'center', label: 'Center', x: 0.5, y: 0.5 },
  { id: 'center-right', label: 'Center Right', x: 0.9, y: 0.5 },
  { id: 'bottom-left', label: 'Bottom Left', x: 0.1, y: 0.9 },
  { id: 'bottom-center', label: 'Bottom Center', x: 0.5, y: 0.9 },
  { id: 'bottom-right', label: 'Bottom Right', x: 0.9, y: 0.9 },
]

export default function PositioningPage() {
  const router = useRouter()
  const { selectedImage, selectedText, setTextPosition } = useMediaContext()
  const [selectedPosition, setSelectedPosition] = useState('center')
  const [textSize, setTextSize] = useState(24)
  const [opacity, setOpacity] = useState(1)

  if (!selectedImage || !selectedText) {
    router.push('/text-generation')
    return null
  }

  const handlePositionSelect = (posId: string) => {
    setSelectedPosition(posId)
    setTextPosition(posId)
  }

  const handleProceed = () => {
    router.push('/composition')
  }

  const getPositionCoordinates = () => {
    const pos = POSITIONS.find(p => p.id === selectedPosition)
    return pos ? { x: pos.x * 100, y: pos.y * 100 } : { x: 50, y: 50 }
  }

  const coords = getPositionCoordinates()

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
            Choose Text Position
          </Typography>
          <Typography variant="body1" sx={{ color: '#b0bec5' }}>
            Select where you want your text to appear on the image
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Image Preview with Position Grid */}
          <Grid item xs={12} md={7}>
            <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
              <CardContent>
                <Box
                  sx={{
                    position: 'relative',
                    width: '100%',
                    paddingBottom: '100%',
                    overflow: 'hidden',
                    borderRadius: 1,
                    backgroundColor: '#000',
                  }}
                >
                  {/* Image */}
                  <img
                    src={selectedImage.url || "/placeholder.svg"}
                    alt="Preview"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />

                  {/* Gradient Overlay */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      background: `radial-gradient(circle at ${coords.x}% ${coords.y}%, rgba(0,0,0,0.3), rgba(0,0,0,0.7))`,
                      zIndex: 1,
                    }}
                  />

                  {/* Position Guides Grid */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gridTemplateRows: 'repeat(3, 1fr)',
                      zIndex: 2,
                      gap: 0,
                    }}
                  >
                    {POSITIONS.map((pos, idx) => (
                      <Box
                        key={pos.id}
                        onClick={() => handlePositionSelect(pos.id)}
                        sx={{
                          cursor: 'pointer',
                          border: selectedPosition === pos.id
                            ? '2px solid #00d4ff'
                            : '1px solid rgba(255,255,255,0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.3s',
                          '&:hover': {
                            borderColor: '#00d4ff',
                            backgroundColor: 'rgba(0,212,255,0.1)',
                          },
                        }}
                      >
                        <Typography
                          sx={{
                            display: selectedPosition === pos.id ? 'block' : 'none',
                            color: '#00d4ff',
                            fontWeight: 'bold',
                            textShadow: '0 0 10px rgba(0,0,0,0.8)',
                          }}
                        >
                          ✓
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* Text Preview */}
                  <Box
                    sx={{
                      position: 'absolute',
                      top: `${coords.y}%`,
                      left: `${coords.x}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: 3,
                    }}
                  >
                    <Typography
                      sx={{
                        color: '#fff',
                        fontSize: `${textSize}px`,
                        fontWeight: 'bold',
                        textAlign: 'center',
                        textShadow: '0 2px 8px rgba(0,0,0,0.8)',
                        maxWidth: '80%',
                        opacity,
                      }}
                    >
                      {selectedText.text}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Controls Panel */}
          <Grid item xs={12} md={5}>
            <Stack spacing={3}>
              {/* Position Selection */}
              <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2, color: '#00d4ff' }}>
                    9-Point Positions
                  </Typography>
                  <Grid container spacing={1}>
                    {POSITIONS.map(pos => (
                      <Grid item xs={4} key={pos.id}>
                        <Paper
                          onClick={() => handlePositionSelect(pos.id)}
                          sx={{
                            p: 1.5,
                            backgroundColor: selectedPosition === pos.id ? '#00d4ff' : '#1e3a5f',
                            color: selectedPosition === pos.id ? '#000' : '#fff',
                            cursor: 'pointer',
                            transition: 'all 0.3s',
                            textAlign: 'center',
                            fontWeight: 'bold',
                            '&:hover': {
                              backgroundColor: selectedPosition === pos.id ? '#00d4ff' : '#2a5a7f',
                              transform: 'scale(1.05)',
                            },
                          }}
                        >
                          <Typography variant="caption">
                            {pos.label}
                          </Typography>
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>

              {/* Text Size Control */}
              <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ mb: 2, color: '#00d4ff' }}>
                    Text Size: {textSize}px
                  </Typography>
                  <Slider
                    value={textSize}
                    onChange={(e, value) => setTextSize(value as number)}
                    min={12}
                    max={72}
                    sx={{
                      color: '#00d4ff',
                      '& .MuiSlider-rail': {
                        backgroundColor: '#1e3a5f',
                      },
                    }}
                  />
                </CardContent>
              </Card>

              {/* Opacity Control */}
              <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ mb: 2, color: '#00d4ff' }}>
                    Text Opacity: {(opacity * 100).toFixed(0)}%
                  </Typography>
                  <Slider
                    value={opacity}
                    onChange={(e, value) => setOpacity(value as number)}
                    min={0}
                    max={1}
                    step={0.1}
                    sx={{
                      color: '#00d4ff',
                      '& .MuiSlider-rail': {
                        backgroundColor: '#1e3a5f',
                      },
                    }}
                  />
                </CardContent>
              </Card>

              {/* Text Preview Card */}
              <Card sx={{ backgroundColor: '#111835', borderColor: '#1e3a5f', border: '1px solid' }}>
                <CardContent>
                  <Typography variant="subtitle2" sx={{ mb: 2, color: '#00d4ff' }}>
                    Selected Text
                  </Typography>
                  <Typography sx={{ color: '#fff', fontSize: textSize / 2, wordBreak: 'break-word' }}>
                    {selectedText.text}
                  </Typography>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        </Grid>

        {/* Action Buttons */}
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'center', mt: 4 }}>
          <Button
            variant="outlined"
            onClick={() => router.push('/text-generation')}
            sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
          >
            Back to Text
          </Button>
          <Button
            variant="contained"
            onClick={handleProceed}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
            }}
          >
            Compose & Download
          </Button>
        </Stack>
      </Box>
    </Box>
  )
}
