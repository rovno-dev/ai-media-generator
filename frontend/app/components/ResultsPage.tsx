'use client'

import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Typography,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material'
import { useRouter } from 'next/navigation'
import { useMediaContext, FinalResult } from '@/app/context/MediaContext'
import { Trash2, Download, Eye } from 'lucide-react'

export default function ResultsPage() {
  const router = useRouter()
  const { history, clearHistory } = useMediaContext()
  const [selectedResult, setSelectedResult] = useState<FinalResult | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleViewDetails = (result: FinalResult) => {
    setSelectedResult(result)
    setPreviewOpen(true)
  }

  const handleDownload = (result: FinalResult) => {
    const link = document.createElement('a')
    link.href = result.finalImageUrl
    link.download = `media-${result.id}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleClearHistory = () => {
    clearHistory()
    setConfirmClear(false)
  }

  const handleNewProject = () => {
    router.push('/')
  }

  if (history.length === 0) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #0a0e27 0%, #111835 100%)',
          py: 4,
          px: 2,
        }}
      >
        <Box sx={{ maxWidth: 900, mx: 'auto', textAlign: 'center' }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2, color: '#00d4ff' }}>
            No Results Yet
          </Typography>
          <Typography sx={{ color: '#b0bec5', mb: 4 }}>
            Start creating your first media project to see it here.
          </Typography>
          <Button
            variant="contained"
            onClick={handleNewProject}
            sx={{
              background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
              color: '#000',
            }}
          >
            Create New Project
          </Button>
        </Box>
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
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#00d4ff' }}>
                My Results
              </Typography>
              <Typography sx={{ color: '#b0bec5' }}>
                {history.length} project{history.length !== 1 ? 's' : ''}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                onClick={handleNewProject}
                sx={{ borderColor: '#1e3a5f', color: '#00d4ff' }}
              >
                New Project
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => setConfirmClear(true)}
                sx={{ borderColor: '#1e3a5f' }}
              >
                Clear History
              </Button>
            </Stack>
          </Box>
        </Box>

        {/* Results Grid */}
        <Grid container spacing={3}>
          {history.map(result => (
            <Grid item xs={12} sm={6} md={4} key={result.id}>
              <Card
                sx={{
                  backgroundColor: '#111835',
                  borderColor: '#1e3a5f',
                  border: '1px solid',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: '#00d4ff',
                    transform: 'scale(1.02)',
                  },
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <CardMedia
                  component="img"
                  height="300"
                  image={result.image}
                  alt={`Result ${result.id}`}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <Typography sx={{ color: '#00d4ff', fontSize: '0.9rem', mb: 1 }}>
                    {new Date(result.timestamp).toLocaleString()}
                  </Typography>
                  <Typography
                    sx={{
                      color: '#fff',
                      mb: 2,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                    }}
                  >
                    {result.text}
                  </Typography>
                  <Typography sx={{ color: '#b0bec5', fontSize: '0.85rem', mb: 2, flex: 1 }}>
                    Position: {result.textPosition.replace('-', ' ').toUpperCase()}
                  </Typography>

                  {/* Action Buttons */}
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleViewDetails(result)}
                      sx={{
                        borderColor: '#1e3a5f',
                        color: '#00d4ff',
                        flex: 1,
                        fontSize: '0.75rem',
                      }}
                      startIcon={<Eye size={16} />}
                    >
                      View
                    </Button>
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => handleDownload(result)}
                      sx={{
                        background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
                        color: '#000',
                        flex: 1,
                        fontSize: '0.75rem',
                      }}
                      startIcon={<Download size={16} />}
                    >
                      Save
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Details Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ backgroundColor: '#111835', color: '#00d4ff' }}>
          Project Details
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: '#111835', py: 2 }}>
          {selectedResult && (
            <Stack spacing={2}>
              {/* Final Image */}
              <Box>
                <Typography sx={{ color: '#00d4ff', mb: 1, fontWeight: 'bold' }}>
                  Final Image
                </Typography>
                <img
                  src={selectedResult.finalImageUrl || "/placeholder.svg"}
                  alt="Final"
                  style={{
                    width: '100%',
                    borderRadius: '8px',
                    maxHeight: '400px',
                    objectFit: 'contain',
                  }}
                />
              </Box>

              {/* Details */}
              <Box sx={{ backgroundColor: '#0a0e27', p: 2, borderRadius: 1 }}>
                <Typography sx={{ color: '#00d4ff', fontWeight: 'bold', mb: 1 }}>
                  Text
                </Typography>
                <Typography sx={{ color: '#fff', mb: 2 }}>
                  {selectedResult.text}
                </Typography>

                <Typography sx={{ color: '#00d4ff', fontWeight: 'bold', mb: 1 }}>
                  Position
                </Typography>
                <Typography sx={{ color: '#fff', mb: 2 }}>
                  {selectedResult.textPosition.replace('-', ' ').toUpperCase()}
                </Typography>

                <Typography sx={{ color: '#00d4ff', fontWeight: 'bold', mb: 1 }}>
                  Created
                </Typography>
                <Typography sx={{ color: '#fff', mb: 2 }}>
                  {new Date(selectedResult.timestamp).toLocaleString()}
                </Typography>

                <Typography sx={{ color: '#00d4ff', fontWeight: 'bold', mb: 1 }}>
                  Original Prompt
                </Typography>
                <Typography sx={{ color: '#b0bec5', fontSize: '0.9rem' }}>
                  {selectedResult.originalPrompt}
                </Typography>
              </Box>

              {/* Image URL for copying */}
              <Box sx={{ backgroundColor: '#0a0e27', p: 2, borderRadius: 1 }}>
                <Typography sx={{ color: '#00d4ff', fontWeight: 'bold', mb: 1 }}>
                  S3 URL
                </Typography>
                <Typography
                  sx={{
                    color: '#b0bec5',
                    fontSize: '0.85rem',
                    wordBreak: 'break-all',
                    fontFamily: 'monospace',
                  }}
                >
                  {selectedResult.finalImageUrl}
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ backgroundColor: '#111835', gap: 1 }}>
          <Button onClick={() => setPreviewOpen(false)} sx={{ color: '#00d4ff' }}>
            Close
          </Button>
          {selectedResult && (
            <Button
              variant="contained"
              onClick={() => {
                handleDownload(selectedResult)
                setPreviewOpen(false)
              }}
              sx={{
                background: 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
                color: '#000',
              }}
            >
              Download
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Confirm Clear Dialog */}
      <Dialog open={confirmClear} onClose={() => setConfirmClear(false)}>
        <DialogTitle sx={{ backgroundColor: '#111835', color: '#fff' }}>
          Clear History?
        </DialogTitle>
        <DialogContent sx={{ backgroundColor: '#111835' }}>
          <Box sx={{ py: 2 }}>
            <Alert severity="warning" sx={{ color: '#fff' }}>
              This will delete all {history.length} project{history.length !== 1 ? 's' : ''} from history.
              This action cannot be undone.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions sx={{ backgroundColor: '#111835', gap: 1 }}>
          <Button onClick={() => setConfirmClear(false)} sx={{ color: '#00d4ff' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleClearHistory}
            sx={{
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ff4444 100%)',
              color: '#fff',
            }}
          >
            Clear History
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
