import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { SwipeDeck } from '@/components/swipe-deck'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { RefreshCw, Filter, Heart, X, ShoppingBag } from 'lucide-react'
import { catalogApi, ClothingItem } from '@/lib/api'
import { useAuth } from '@/contexts/auth-context'

export function SwipePage() {
  const [currentPage, setCurrentPage] = useState(0)
  const [allItems, setAllItems] = useState<ClothingItem[]>([])
  const [swipedItems, setSwipedItems] = useState<Set<number>>(new Set())
  const { user } = useAuth()

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['catalog', currentPage],
    queryFn: () => catalogApi.getCatalog(currentPage, 20),
    enabled: !!user,
  })

  useEffect(() => {
    if (data?.data.content) {
      setAllItems(prev => {
        const newItems = data.data.content.filter(
          item => !prev.some(existing => existing.id === item.id)
        )
        return [...prev, ...newItems]
      })
    }
  }, [data])

  const handleSwipeComplete = (item: ClothingItem, _action: 'LIKE' | 'DISLIKE' | 'SUPER_LIKE') => {
    setSwipedItems(prev => new Set([...prev, item.id]))
    
    // Load more items if we're running low
    if (allItems.length - swipedItems.size < 5 && data?.data.totalPages > currentPage + 1) {
      setCurrentPage(prev => prev + 1)
    }
  }


  const handleRefresh = () => {
    setAllItems([])
    setSwipedItems(new Set())
    setCurrentPage(0)
    refetch()
  }

  const availableItems = allItems.filter(item => !swipedItems.has(item.id))

  if (isLoading && allItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center h-96">
          <div className="loading-dots mb-4">
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
          <p className="text-muted-foreground">Loading fashion items...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Error Loading Items</CardTitle>
            <CardDescription className="text-center">
              We couldn't load the fashion items. Please try again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleRefresh} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-2">Discover Fashion</h1>
        <p className="text-muted-foreground">
          Swipe right to like, left to pass. Find your perfect style!
        </p>
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-4 mb-8">
        <div className="flex items-center gap-2">
          <Heart className="h-4 w-4 text-red-500" />
          <span className="text-sm text-muted-foreground">
            {swipedItems.size} items viewed
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-blue-500" />
          <span className="text-sm text-muted-foreground">
            {availableItems.length} remaining
          </span>
        </div>
      </div>

      {/* Swipe Deck */}
      <div className="flex justify-center">
        <SwipeDeck
          items={availableItems}
          onSwipeComplete={handleSwipeComplete}
        />
      </div>

      {/* Actions */}
      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" onClick={handleRefresh}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Instructions */}
      <div className="max-w-md mx-auto mt-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">How to Use</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-green-500" />
              <span className="text-sm">Swipe right or tap heart to like</span>
            </div>
            <div className="flex items-center gap-2">
              <X className="h-4 w-4 text-red-500" />
              <span className="text-sm">Swipe left or tap X to pass</span>
            </div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-blue-500" />
              <span className="text-sm">Tap bag to add to cart</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
