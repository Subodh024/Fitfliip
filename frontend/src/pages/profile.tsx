import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  User, 
  Mail, 
  Calendar, 
  Heart, 
  ShoppingBag, 
  Settings, 
  Edit3,
  Camera,
  LogOut
} from 'lucide-react'
import { userApi, swipeApi } from '@/lib/api'
import { formatDate, getInitials } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)

  const { data: swipeHistory } = useQuery({
    queryKey: ['swipeHistory', user?.userId],
    queryFn: () => swipeApi.getSwipeHistory(user!.userId),
    enabled: !!user,
  })

  const { data: likedItems } = useQuery({
    queryKey: ['likedItems', user?.userId],
    queryFn: () => swipeApi.getLikedItems(user!.userId),
    enabled: !!user,
  })

  const handleLogout = () => {
    logout()
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out.',
    })
  }

  const handleEditProfile = () => {
    setIsEditing(true)
    // In a real app, this would open an edit modal or navigate to edit page
    toast({
      title: 'Edit Profile',
      description: 'Profile editing feature coming soon!',
    })
  }

  const handleChangeAvatar = () => {
    // In a real app, this would open avatar upload modal
    toast({
      title: 'Change Avatar',
      description: 'Avatar change feature coming soon!',
    })
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Not Logged In</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link to="/login">Sign In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const likedCount = likedItems?.data?.length || 0
  const totalSwipes = swipeHistory?.data?.length || 0

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Profile Header */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.avatarUrl || undefined} alt={user.name} />
                <AvatarFallback className="text-2xl">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
              <Button
                size="icon"
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full"
                onClick={handleChangeAvatar}
              >
                <Camera className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">{user.name}</h1>
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">{user.email}</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2 mb-4">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Member since {formatDate(user.createdAt)}
                </span>
              </div>
              
              <div className="flex gap-2 justify-center md:justify-start">
                <Button onClick={handleEditProfile} variant="outline" size="sm">
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/app/settings">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <Heart className="h-8 w-8 text-red-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{likedCount}</h3>
            <p className="text-muted-foreground">Items Liked</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <User className="h-8 w-8 text-blue-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">{totalSwipes}</h3>
            <p className="text-muted-foreground">Total Swipes</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6 text-center">
            <ShoppingBag className="h-8 w-8 text-green-500 mx-auto mb-2" />
            <h3 className="text-2xl font-bold">0</h3>
            <p className="text-muted-foreground">Orders Placed</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Liked Items */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Recently Liked
            </CardTitle>
          </CardHeader>
          <CardContent>
            {likedCount === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No liked items yet</p>
                <Button asChild variant="outline" className="mt-4">
                  <Link to="/app">Start Swiping</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {likedItems?.data?.slice(0, 5).map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted">
                    <div className="w-12 h-12 bg-muted rounded-lg" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">Item #{item.clothingId}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(item.timestamp)}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {item.action}
                    </Badge>
                  </div>
                ))}
                {likedCount > 5 && (
                  <Button variant="outline" className="w-full">
                    View All Liked Items
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Account Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/app/cart">
                <ShoppingBag className="h-4 w-4 mr-2" />
                View Cart
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/app/recommendations">
                <Heart className="h-4 w-4 mr-2" />
                View Recommendations
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/app/notifications">
                <Mail className="h-4 w-4 mr-2" />
                Notifications
              </Link>
            </Button>
            
            <Separator />
            
            <Button 
              variant="destructive" 
              className="w-full justify-start"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
