import { Home, Search, ShoppingBag, User, Sparkles } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function BottomNavigation() {
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  const navItems = [
    {
      path: '/app',
      icon: Home,
      label: 'Home',
    },
    {
      path: '/app/catalog',
      icon: Search,
      label: 'Browse',
    },
    {
      path: '/app/try-on',
      icon: Sparkles,
      label: 'Try-On',
    },
    {
      path: '/app/cart',
      icon: ShoppingBag,
      label: 'Cart',
    },
    {
      path: '/app/profile',
      icon: User,
      label: 'Profile',
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.path)
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 px-3 py-2 rounded-lg transition-colors",
                active
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", active && "scale-110")} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
