import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RefreshCw, Heart, ShoppingBag, Sparkles } from 'lucide-react'
import { recommendationApi, ClothingItem } from '@/lib/api'
import { formatPrice, parseSizes } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'
import { cartApi } from '@/lib/api'

export function RecommendationsPage() {
  const [refreshing, setRefreshing] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['recommendations', user?.userId],
    queryFn: () => recommendationApi.getRecommendations({
      userId: user!.userId,
      limit: 20,
    }),
    enabled: !!user,
  })

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await refetch()
      toast({
        title: 'Recommendations updated!',
        description: 'We found new items you might love.',
      })
    } finally {
      setRefreshing(false)
    }
  }

  const handleAddToCart = async (item: ClothingItem) => {
    if (!user) return

    try {
      await cartApi.addToCart({
        userId: user.userId,
        clothingId: item.id,
        quantity: 1,
        selectedSize: parseSizes(item.sizes)[0] || 'M',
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
          <p className="text-muted-foreground">Finding your perfect matches...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Error Loading Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={handleRefresh} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const recommendations = data?.data.recommendations || []
  const confidence = data?.data.confidence || 0

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">For You</h1>
        </div>
        <p className="text-muted-foreground mb-4">
          Personalized recommendations based on your style preferences
        </p>
        
        {/* Confidence Score */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            {Math.round(confidence * 100)}% Match
          </Badge>
          <span className="text-sm text-muted-foreground">
            Algorithm: {data?.data.algorithm || 'preference-based'}
          </span>
        </div>

        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Recommendations
        </Button>
      </div>

      {/* Recommendations Grid */}
      {recommendations.length === 0 ? (
        <div className="text-center py-12">
          <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No recommendations yet</h2>
          <p className="text-muted-foreground mb-6">
            Start swiping to help us learn your style preferences
          </p>
          <Button asChild>
            <Link to="/app">Start Swiping</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {recommendations.map((item) => (
            <Card key={item.id} className="group hover:shadow-lg transition-shadow">
              <div className="relative">
                <Link to={`/app/product/${item.id}`}>
                  <img
                    src={item.assetUrl}
                    alt={item.name}
                    className="w-full h-64 object-cover"
                  />
                </Link>
                <div className="absolute top-2 left-2">
                  <Badge variant="secondary" className="bg-black/50 text-white">
                    {item.category}
                  </Badge>
                </div>
                <div className="absolute top-2 right-2">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 bg-black/50 text-white hover:bg-black/70"
                  >
                    <Heart className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold line-clamp-2">{item.name}</h3>
                    <span className="font-bold text-lg">{formatPrice(item.price)}</span>
                  </div>
                  
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{item.fabric}</span>
                    <span>•</span>
                    <span>{item.color}</span>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-muted-foreground">
                      Sizes: {parseSizes(item.sizes).join(', ')}
                    </span>
                    <Button
                      size="sm"
                      onClick={() => handleAddToCart(item)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <ShoppingBag className="h-4 w-4 mr-1" />
                      Add
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* How Recommendations Work */}
      <Card className="mt-12">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            How Our Recommendations Work
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Your Preferences</h3>
              <p className="text-sm text-muted-foreground">
                We analyze your swipe patterns and liked items to understand your style
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">AI Matching</h3>
              <p className="text-sm text-muted-foreground">
                Our algorithm finds items that match your preferences and style
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-3">
                <RefreshCw className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Continuous Learning</h3>
              <p className="text-sm text-muted-foreground">
                Recommendations improve as you interact with more items
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
