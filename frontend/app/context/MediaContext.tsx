'use client'

import React, { createContext, useContext, useEffect, ReactNode } from 'react'

export interface MediaGenerationData {
  composition: string
  colorPalette: string[]
  logo?: File | null
  fonts: {
    heading: string
    body: string
  }
  aspectRatio: string
  creativity: 'default' | 'creative' | 'high'
  textPrompt: string
}

export interface GeneratedImage {
  id: string
  url: string
  prompt: string
  timestamp: number
}

export interface TextVariant {
  id: string
  text: string
  source: 'gigachat'
}

export interface FinalResult {
  id: string
  image: string
  text: string
  textPosition: string
  finalImageUrl: string
  timestamp: number
  originalPrompt: string
}

interface MediaContextType {
  currentFormData: Partial<MediaGenerationData> | null
  generatedImages: GeneratedImage[]
  selectedImage: GeneratedImage | null
  textVariants: TextVariant[]
  selectedText: TextVariant | null
  textPosition: string
  history: FinalResult[]
  
  updateFormData: (data: Partial<MediaGenerationData>) => void
  setGeneratedImages: (images: GeneratedImage[]) => void
  selectImage: (image: GeneratedImage | null) => void
  setTextVariants: (variants: TextVariant[]) => void
  selectText: (variant: TextVariant | null) => void
  setTextPosition: (position: string) => void
  addToHistory: (result: FinalResult) => void
  clearHistory: () => void
  loadFromHistory: (id: string) => void
  reset: () => void
}

const MediaContext = createContext<MediaContextType | undefined>(undefined)

export function MediaProvider({ children }: { children: ReactNode }) {
  const [currentFormData, setCurrentFormData] = React.useState<Partial<MediaGenerationData> | null>(null)
  const [generatedImages, setGeneratedImages] = React.useState<GeneratedImage[]>([])
  const [selectedImage, setSelectedImage] = React.useState<GeneratedImage | null>(null)
  const [textVariants, setTextVariants] = React.useState<TextVariant[]>([])
  const [selectedText, setSelectedText] = React.useState<TextVariant | null>(null)
  const [textPosition, setTextPosition] = React.useState<string>('center')
  const [history, setHistory] = React.useState<FinalResult[]>([])

  // Load from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('media_history')
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory))
      } catch (e) {
        console.error('Failed to load history:', e)
      }
    }

    const savedFormData = localStorage.getItem('media_form_data')
    if (savedFormData) {
      try {
        setCurrentFormData(JSON.parse(savedFormData))
      } catch (e) {
        console.error('Failed to load form data:', e)
      }
    }
  }, [])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('media_history', JSON.stringify(history))
  }, [history])

  // Save form data to localStorage whenever it changes
  useEffect(() => {
    if (currentFormData) {
      localStorage.setItem('media_form_data', JSON.stringify(currentFormData))
    }
  }, [currentFormData])

  const updateFormData = (data: Partial<MediaGenerationData>) => {
    setCurrentFormData(prev => ({ ...prev, ...data }))
  }

  const selectImage = (image: GeneratedImage | null) => {
    setSelectedImage(image)
  }

  const selectText = (variant: TextVariant | null) => {
    setSelectedText(variant)
  }

  const addToHistory = (result: FinalResult) => {
    setHistory(prev => [result, ...prev])
  }

  const clearHistory = () => {
    setHistory([])
    localStorage.removeItem('media_history')
  }

  const loadFromHistory = (id: string) => {
    const result = history.find(r => r.id === id)
    if (result) {
      // Load previous prompt data if available
      setCurrentFormData({
        composition: result.originalPrompt,
        textPrompt: result.text,
      })
    }
  }

  const reset = () => {
    setCurrentFormData(null)
    setGeneratedImages([])
    setSelectedImage(null)
    setTextVariants([])
    setSelectedText(null)
    setTextPosition('center')
  }

  return (
    <MediaContext.Provider
      value={{
        currentFormData,
        generatedImages,
        selectedImage,
        textVariants,
        selectedText,
        textPosition,
        history,
        updateFormData,
        setGeneratedImages,
        selectImage,
        setTextVariants,
        selectText,
        setTextPosition,
        addToHistory,
        clearHistory,
        loadFromHistory,
        reset,
      }}
    >
      {children}
    </MediaContext.Provider>
  )
}

export function useMediaContext() {
  const context = useContext(MediaContext)
  if (!context) {
    throw new Error('useMediaContext must be used within MediaProvider')
  }
  return context
}
