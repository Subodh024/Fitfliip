import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ShoppingBag, CreditCard, Share2, Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { cartApi } from '@/lib/api'
import { useAuth } from '@/contexts/auth-context'

interface TryOnResultData {
  tryOnUrl: string
  clothingItem: {
    id: number
    name: string
    price: number
    imageUrl: string
    description?: string
    category?: string
    color?: string
  }
}

export function TryOnResult() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)

  // Get data from navigation state
  const data = location.state as TryOnResultData

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Try-On Data</h1>
          <p className="text-gray-600 mb-6">No try-on result found. Please try again.</p>
          <Button onClick={() => navigate('/swipe')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Catalog
          </Button>
        </div>
      </div>
    )
  }

  const handleAddToCart = async () => {
    if (!user) return

    setIsLoading(true)
    try {
      await cartApi.addToCart({
        userId: user.userId,
        clothingId: data.clothingItem.id,
        quantity: 1,
        selectedSize: 'M', // Default size, could be made configurable
      })

      toast({
        title: 'Added to Cart',
        description: `${data.clothingItem.name} has been added to your cart.`,
      })
    } catch (error) {
      console.error('Error adding to cart:', error)
      toast({
        title: 'Error',
        description: 'Failed to add item to cart. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleBuyNow = () => {
    // Add to cart first, then navigate to checkout
    handleAddToCart()
    setTimeout(() => {
      navigate('/checkout')
    }, 1000)
  }

  const handleBackToCatalog = () => {
    navigate('/swipe')
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Check out this ${data.clothingItem.name} on me!`,
          text: `I tried on ${data.clothingItem.name} using FitFlip's virtual try-on!`,
          url: window.location.href,
        })
      } catch (error) {
        console.log('Error sharing:', error)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      toast({
        title: 'Link Copied',
        description: 'Try-on link has been copied to clipboard.',
      })
    }
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = data.tryOnUrl
    link.download = `tryon-${data.clothingItem.name.replace(/\s+/g, '-')}.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Download Started',
      description: 'Your try-on image is being downloaded.',
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Button
              onClick={handleBackToCatalog}
              variant="ghost"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Catalog
            </Button>
            
            <div className="flex items-center gap-2">
              <Button
                onClick={handleShare}
                variant="ghost"
                size="sm"
                className="flex items-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                Share
              </Button>
              <Button
                onClick={handleDownload}
                variant="ghost"
                size="sm"
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Try-On Image */}
          <div className="space-y-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <Card className="overflow-hidden">
                <CardContent className="p-0">
                  <img
                    src={data.tryOnUrl}
                    alt={`Try-on result for ${data.clothingItem.name}`}
                    className="w-full h-auto object-cover"
                  />
                </CardContent>
              </Card>
              
              {/* Try-On Badge */}
              <div className="absolute top-4 left-4">
                <Badge className="bg-green-500 text-white">
                  Virtual Try-On
                </Badge>
              </div>
            </motion.div>
          </div>

          {/* Product Info & Actions */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">
                        {data.clothingItem.name}
                      </h1>
                      {data.clothingItem.category && (
                        <Badge variant="outline" className="mt-2">
                          {data.clothingItem.category}
                        </Badge>
                      )}
                    </div>

                    <div className="text-3xl font-bold text-purple-600">
                      ${data.clothingItem.price.toFixed(2)}
                    </div>

                    {data.clothingItem.description && (
                      <p className="text-gray-600">
                        {data.clothingItem.description}
                      </p>
                    )}

                    {data.clothingItem.color && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-700">Color:</span>
                        <Badge variant="secondary">{data.clothingItem.color}</Badge>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button
                  onClick={handleAddToCart}
                  disabled={isLoading}
                  className="w-full h-12 text-lg"
                  variant="outline"
                >
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  {isLoading ? 'Adding...' : 'Add to Cart'}
                </Button>

                <Button
                  onClick={handleBuyNow}
                  disabled={isLoading}
                  className="w-full h-12 text-lg bg-purple-600 hover:bg-purple-700"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  Buy Now
                </Button>
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-500">
                  Love this look? Try more items from our catalog!
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TryOnResult
