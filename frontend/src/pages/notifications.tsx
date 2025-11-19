import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Bell, BellOff, Mail, Smartphone, ShoppingBag, Heart, Trash2 } from 'lucide-react'
import { notificationApi, NotificationLog } from '@/lib/api'
import { formatDateTime } from '@/lib/utils'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'

export function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const { user } = useAuth()
  const { toast } = useToast()

  const { data: notifications, isLoading, error, refetch } = useQuery({
    queryKey: ['notifications', user?.userId],
    queryFn: () => notificationApi.getNotificationHistory(user!.userId),
    enabled: !!user,
  })

  const getNotificationIcon = (type: string, channel: string) => {
    if (channel === 'EMAIL') return <Mail className="h-4 w-4" />
    if (channel === 'SMS') return <Smartphone className="h-4 w-4" />
    if (type === 'NEW_ITEM') return <ShoppingBag className="h-4 w-4" />
    if (type === 'PROMOTION') return <Heart className="h-4 w-4" />
    return <Bell className="h-4 w-4" />
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'NEW_ITEM':
        return 'text-blue-600'
      case 'PROMOTION':
        return 'text-purple-600'
      case 'ORDER_UPDATE':
        return 'text-green-600'
      case 'RECOMMENDATION':
        return 'text-orange-600'
      default:
        return 'text-gray-600'
    }
  }

  const filteredNotifications = notifications?.data?.filter(notification => {
    if (filter === 'all') return true
    if (filter === 'unread') return notification.status === 'PENDING'
    if (filter === 'read') return notification.status === 'SENT'
    return true
  }) || []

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
          <p className="text-muted-foreground">Loading notifications...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-center">Error Loading Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => refetch()} className="w-full">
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Notifications</h1>
          <p className="text-muted-foreground">
            Stay updated with your fashion journey
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <BellOff className="h-4 w-4 mr-2" />
            Mark All Read
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        <Button
          variant={filter === 'unread' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('unread')}
        >
          Unread
        </Button>
        <Button
          variant={filter === 'read' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('read')}
        >
          Read
        </Button>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">No notifications</h2>
          <p className="text-muted-foreground">
            {filter === 'all' 
              ? "You're all caught up! We'll notify you when something new happens."
              : `No ${filter} notifications found.`
            }
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotifications.map((notification) => (
            <Card key={notification.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-full bg-muted ${getNotificationColor(notification.notificationType)}`}>
                    {getNotificationIcon(notification.notificationType, notification.channel)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-sm">{notification.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={notification.status === 'SENT' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {notification.status}
                        </Badge>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2">
                      {notification.message}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>{formatDateTime(notification.sentAt)}</span>
                      <span>•</span>
                      <span className="capitalize">{notification.channel.toLowerCase()}</span>
                      <span>•</span>
                      <span className="capitalize">{notification.notificationType.toLowerCase().replace('_', ' ')}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Notification Settings */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">New Items</h4>
                <p className="text-sm text-muted-foreground">
                  Get notified when new items match your preferences
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Enable
              </Button>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Promotions</h4>
                <p className="text-sm text-muted-foreground">
                  Receive special offers and discounts
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Enable
              </Button>
            </div>
            
            <Separator />
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Order Updates</h4>
                <p className="text-sm text-muted-foreground">
                  Track your orders and shipping updates
                </p>
              </div>
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Enable
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
