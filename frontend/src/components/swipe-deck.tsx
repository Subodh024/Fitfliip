import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { Heart, X, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ClothingItem } from '@/lib/api'
import { formatPrice, parseSizes } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import { swipeApi, cartApi } from '@/lib/api'
import { useAuth } from '@/contexts/auth-context'

interface SwipeDeckProps {
  items: ClothingItem[]
  onSwipeComplete?: (item: ClothingItem, action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE') => void
}

export function SwipeDeck({ items, onSwipeComplete }: SwipeDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const constraintsRef = useRef<HTMLDivElement>(null)

  const currentItem = items[currentIndex]
  const nextItem = items[currentIndex + 1]

  const handleSwipe = async (action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE') => {
    if (!currentItem || !user || isAnimating) return

    setIsAnimating(true)

    try {
      // Record swipe action - this will automatically generate try-on if action is LIKE
      const response = await swipeApi.swipe({
        userId: user.userId,
        clothingId: currentItem.id,
        action,
      })

      // If swiping right (LIKE) and try-on was generated, show the result
      if (action === 'LIKE' && response.data.tryOnUrl) {
        // Navigate to try-on result page
        navigate('/tryon/result', {
          state: {
            tryOnUrl: response.data.tryOnUrl,
            clothingItem: currentItem
          }
        })
        return // Don't continue to next item, user will see try-on result
      }

      onSwipeComplete?.(currentItem, action)
      
      toast({
        title: action === 'LIKE' ? 'Liked!' : action === 'SUPER_LIKE' ? 'Super Liked!' : 'Passed',
        description: action === 'LIKE' 
          ? (response.data.tryOnUrl ? 'Try-on generated!' : 'Upload a photo to enable try-on')
          : undefined,
      })

      // Move to next item after animation
      setTimeout(() => {
        setCurrentIndex(prev => prev + 1)
        setIsAnimating(false)
      }, 300)
    } catch (error: any) {
      console.error('Swipe error:', error)
      
      let errorMessage = 'Failed to process swipe. Please try again.'
      
      if (error.response?.status === 400) {
        if (error.response?.data?.message?.includes('User not found')) {
          errorMessage = 'User not found. Please complete registration first.'
        } else if (error.response?.data?.message?.includes('photo')) {
          errorMessage = 'Please upload your photo first to enable virtual try-on.'
        }
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      })
      setIsAnimating(false)
    }
  }


  const handleAddToCart = async () => {
    if (!currentItem || !user) return

    try {
      await cartApi.addToCart({
        userId: user.userId,
        clothingId: currentItem.id,
        quantity: 1,
        selectedSize: parseSizes(currentItem.sizes)[0] || 'M',
      })

      toast({
        title: 'Added to cart!',
        description: `${currentItem.name} has been added to your cart.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add item to cart. Please try again.',
        variant: 'destructive',
      })
    }
  }



  if (!currentItem) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-center">
        <Heart className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No more items!</h3>
        <p className="text-muted-foreground">
          You've seen all available items. Check back later for new arrivals.
        </p>
      </div>
    )
  }

  return (
    <div className="relative w-full max-w-sm mx-auto h-[600px]" ref={constraintsRef}>
      {/* Current Card */}
      <motion.div
        key={currentItem.id}
        className="absolute inset-0"
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.2}
        onDragEnd={(_, info) => {
          if (info.offset.x > 100) {
            handleSwipe('LIKE')
          } else if (info.offset.x < -100) {
            handleSwipe('DISLIKE')
          }
        }}
        animate={isAnimating ? { scale: 0.8, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="h-full overflow-hidden">
          <div className="relative h-2/3">
            <img
              src={currentItem.assetUrl}
              alt={currentItem.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge variant="secondary" className="bg-black/50 text-white">
                {currentItem.category}
              </Badge>
            </div>
            <div className="absolute top-4 right-4">
              <Badge variant="secondary" className="bg-black/50 text-white">
                {formatPrice(currentItem.price)}
              </Badge>
            </div>
          </div>
          <CardContent className="p-4 h-1/3 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-lg mb-1">{currentItem.name}</h3>
              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                {currentItem.description}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{currentItem.fabric}</span>
                <span>•</span>
                <span>{currentItem.color}</span>
                <span>•</span>
                <span>Sizes: {parseSizes(currentItem.sizes).join(', ')}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Next Card (Preview) */}
      {nextItem && (
        <motion.div
          className="absolute inset-0 z-[-1]"
          initial={{ scale: 0.95, opacity: 0.5 }}
          animate={{ scale: 0.95, opacity: 0.5 }}
        >
          <Card className="h-full overflow-hidden">
            <div className="relative h-2/3">
              <img
                src={nextItem.assetUrl}
                alt={nextItem.name}
                className="w-full h-full object-cover"
              />
            </div>
            <CardContent className="p-4 h-1/3">
              <h3 className="font-semibold text-lg mb-1">{nextItem.name}</h3>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {nextItem.description}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Action Buttons */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
        <Button
          size="icon"
          variant="outline"
          className="h-12 w-12 rounded-full bg-white shadow-lg"
          onClick={() => handleSwipe('DISLIKE')}
          disabled={isAnimating}
        >
          <X className="h-6 w-6 text-red-500" />
        </Button>
        
        <Button
          size="icon"
          variant="outline"
          className="h-12 w-12 rounded-full bg-white shadow-lg"
          onClick={handleAddToCart}
          disabled={isAnimating}
        >
          <ShoppingBag className="h-6 w-6 text-blue-500" />
        </Button>
        
        <Button
          size="icon"
          variant="outline"
          className="h-12 w-12 rounded-full bg-white shadow-lg"
          onClick={() => handleSwipe('LIKE')}
          disabled={isAnimating}
        >
          <Heart className="h-6 w-6 text-green-500" />
        </Button>
      </div>

    </div>
  )
}
