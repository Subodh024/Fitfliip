import { Outlet } from 'react-router-dom'
import { BottomNavigation } from '@/components/bottom-navigation'
import { TopNavigation } from '@/components/top-navigation'

export function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <TopNavigation />
      <main className="pb-20">
        <Outlet />
      </main>
      <BottomNavigation />
    </div>
  )
}
