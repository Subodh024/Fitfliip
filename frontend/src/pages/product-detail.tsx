import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ArrowLeft, Heart, ShoppingBag, Share2, Star } from 'lucide-react'
import { catalogApi, cartApi, swipeApi } from '@/lib/api'
import { formatPrice, parseSizes } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [isGeneratingTryOn, setIsGeneratingTryOn] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', id],
    queryFn: () => catalogApi.getCatalogItem(Number(id)),
    enabled: !!id,
  })

  const item = data?.data

  const handleAddToCart = async () => {
    if (!user || !item) return

    if (!selectedSize) {
      toast({
        title: 'Please select a size',
        description: 'Choose a size before adding to cart.',
        variant: 'destructive',
      })
      return
    }

    try {
      await cartApi.addToCart({
        userId: user.userId,
        clothingId: item.id,
        quantity,
        selectedSize,
      })

      toast({
        title: 'Added to cart!',
        description: `${item.name} has been added to your cart.`,
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add item to cart. Please try again.',
        variant: 'destructive',
      })
    }
  }

  const handleVirtualTryOn = async () => {
    if (!user || !item) return

    setIsGeneratingTryOn(true)
    try {
      const response = await swipeApi.swipe({
        userId: user.userId,
        clothingId: item.id,
        action: 'LIKE',
      })

      if (response.data.tryOnUrl) {
        // Open try-on result in new tab or modal
        window.open(response.data.tryOnUrl, '_blank')
        toast({
          title: 'Virtual try-on generated!',
          description: 'Check out how this item looks on you.',
        })
      } else {
        throw new Error('No try-on URL received')
      }
    } catch (error) {
      toast({
        title: 'Try-on failed',
        description: 'Could not generate virtual try-on. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsGeneratingTryOn(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item?.name,
          text: item?.description,
          url: window.location.href,
        })
      } catch (error) {
        // User cancelled sharing
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(window.location.href)
      toast({
        title: 'Link copied!',
        description: 'Product link has been copied to clipboard.',
      })
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center h-96">
          <div className="loading-dots mb-4">
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
          <p className="text-muted-foreground">Loading product details...</p>
        </div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Product Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate('/app/catalog')} className="w-full">
              Back to Catalog
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const sizes = parseSizes(item.sizes)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Product Image */}
        <div className="space-y-4">
          <div className="aspect-square rounded-lg overflow-hidden bg-muted">
            <img
              src={item.assetUrl}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Additional Images Placeholder */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square rounded-lg bg-muted" />
            ))}
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between mb-2">
              <h1 className="text-3xl font-bold">{item.name}</h1>
              <Button variant="ghost" size="icon" onClick={handleShare}>
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
            
            <div className="flex items-center gap-2 mb-4">
              <Badge variant="secondary">{item.category}</Badge>
              <Badge variant="outline">{item.fabric}</Badge>
              <Badge variant="outline">{item.color}</Badge>
            </div>
            
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">(4.8) • 124 reviews</span>
            </div>
            
            <p className="text-3xl font-bold mb-4">{formatPrice(item.price)}</p>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground">{item.description}</p>
          </div>

          {/* Size Selection */}
          <div>
            <h3 className="font-semibold mb-3">Size</h3>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => (
                <Button
                  key={size}
                  variant={selectedSize === size ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div>
            <h3 className="font-semibold mb-3">Quantity</h3>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
              >
                -
              </Button>
              <span className="w-12 text-center">{quantity}</span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(quantity + 1)}
              >
                +
              </Button>
            </div>
          </div>

          {/* Stock Status */}
          <div className="text-sm text-muted-foreground">
            {item.stockQuantity > 0 ? (
              <span className="text-green-600">In stock ({item.stockQuantity} available)</span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </div>

          <Separator />

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={handleVirtualTryOn}
              disabled={isGeneratingTryOn || !user}
              className="w-full"
              size="lg"
            >
              {isGeneratingTryOn ? (
                <>
                  <div className="loading-dots mr-2">
                    <div></div>
                    <div></div>
                    <div></div>
                    <div></div>
                  </div>
                  Generating Try-On...
                </>
              ) : (
                'Virtual Try-On'
              )}
            </Button>
            
            <div className="flex gap-3">
              <Button
                variant="outline"
                size="lg"
                className="flex-1"
                disabled={!user}
              >
                <Heart className="h-4 w-4 mr-2" />
                Save
              </Button>
              
              <Button
                onClick={handleAddToCart}
                disabled={!user || !selectedSize || item.stockQuantity === 0}
                size="lg"
                className="flex-1"
              >
                <ShoppingBag className="h-4 w-4 mr-2" />
                Add to Cart
              </Button>
            </div>
          </div>

          {/* Product Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Product Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Brand ID:</span>
                <span>{item.brandId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fabric:</span>
                <span>{item.fabric}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Color:</span>
                <span>{item.color}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Added:</span>
                <span>{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
