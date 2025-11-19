import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, X, ShoppingBag, Upload } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent } from '../components/ui/card'
import { vtonApi, ClothingItem } from '../lib/api/vtonApi'
import { useAuthStore } from '../contexts/AuthContext'
import { useToast } from '../components/ui/use-toast'

export function Browse() {
  const [clothes, setClothes] = useState<ClothingItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [isGenerating, setIsGenerating] = useState(false)
  const { user } = useAuthStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    loadClothes()
  }, [])

  const loadClothes = async () => {
    try {
      setIsLoading(true)
      const response = await vtonApi.getClothes(0, 50) // Load first 50 items
      setClothes(response.content.filter(item => item.isActive))
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load clothes. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSwipeLeft = () => {
    if (currentIndex < clothes.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      // Reset to beginning when reaching the end
      setCurrentIndex(0)
    }
  }

  const handleSwipeRight = async () => {
    if (!user) return
    
    const currentClothing = clothes[currentIndex]
    if (!currentClothing) return

    setIsGenerating(true)
    try {
      const response = await vtonApi.tryOn(
        user.id,
        currentClothing.id,
        user.photoUrl || ''
      )
      
      if (response.tryOnUrl) {
        navigate(`/try-on/${currentClothing.id}?tryOnUrl=${encodeURIComponent(response.tryOnUrl)}`)
      }
    } catch (error) {
      toast({
        title: 'Try-On Failed',
        description: 'Failed to generate try-on. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleGalleryUpload = () => {
    navigate('/try-on')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading clothes...</p>
        </div>
      </div>
    )
  }

  if (clothes.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No clothes available</p>
          <Button onClick={loadClothes}>Refresh</Button>
        </div>
      </div>
    )
  }

  const currentClothing = clothes[currentIndex]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Browse Clothes</h1>
          <Button
            onClick={handleGalleryUpload}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            Upload from Gallery
          </Button>
        </div>
        
        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="text-sm text-gray-600">
            {currentIndex + 1} of {clothes.length}
          </span>
        </div>
      </div>

      {/* Clothing Card */}
      <div className="px-4 pb-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
            className="max-w-sm mx-auto"
          >
            <Card className="overflow-hidden">
              <div className="aspect-[3/4] relative">
                <img
                  src={currentClothing.assetUrl}
                  alt={currentClothing.name}
                  className="w-full h-full object-cover"
                />
                {isGenerating && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                      <p className="text-sm">Generating try-on...</p>
                    </div>
                  </div>
                )}
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{currentClothing.name}</h3>
                <p className="text-gray-600 text-sm mb-2">{currentClothing.description}</p>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-lg font-bold text-purple-600">
                    ${currentClothing.price}
                  </span>
                  <span className="text-sm text-gray-500">
                    {currentClothing.category}
                  </span>
                </div>
                <div className="text-xs text-gray-500">
                  <p>Sizes: {currentClothing.sizes}</p>
                  <p>Color: {currentClothing.color}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
        <Button
          onClick={handleSwipeLeft}
          variant="outline"
          size="lg"
          className="w-16 h-16 rounded-full"
        >
          <X className="w-6 h-6" />
        </Button>
        
        <Button
          onClick={handleSwipeRight}
          disabled={isGenerating}
          size="lg"
          className="w-16 h-16 rounded-full bg-purple-600 hover:bg-purple-700"
        >
          <Heart className="w-6 h-6" />
        </Button>
        
        <Button
          variant="outline"
          size="lg"
          className="w-16 h-16 rounded-full"
        >
          <ShoppingBag className="w-6 h-6" />
        </Button>
      </div>

      {/* Instructions */}
      <div className="fixed top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm text-gray-600 max-w-xs">
        <p className="font-medium mb-1">How to use:</p>
        <p>• Swipe right (❤️) to try on</p>
        <p>• Swipe left (❌) to skip</p>
        <p>• Use gallery upload for your own clothes</p>
      </div>
    </div>
  )
}

