import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ProfileSetup } from './pages/ProfileSetup'
import { Browse } from './pages/Browse'
import { TryOn } from './pages/TryOn'
import { EnhancedTryOn } from './pages/enhanced-try-on'
import { UserProfile } from './pages/user-profile'
import { useAuthStore } from './contexts/AuthContext'
import { useEffect } from 'react'
import { ThemeProvider} from './contexts/theme-provider';
import { Layout } from './components/layout'
import { AuthProvider } from './contexts/auth-context'

// Import additional pages with correct export names
import { RecommendationsPage } from './pages/recommendations'
import { ProductDetailPage } from './pages/product-detail'
import { ProfilePage } from './pages/profile'
import { LandingPage } from './pages/landing'

const queryClient = new QueryClient()

function App() {
  const { user, initializeAuth } = useAuthStore()

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  return (
    <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Router>
            <Routes>
            {/* Landing page as default route */}
            <Route path="/" element={<LandingPage />} />

            {/* Profile setup route */}
            <Route 
              path="/setup" 
              element={
                user ? <ProfileSetup /> : <Navigate to="/" replace />
              } 
            />

            {/* Main application routes within Layout - require user with photo */}
            <Route 
              path="/app" 
              element={
                user?.photoUrl ? <Layout /> : <Navigate to="/setup" replace />
              }
            >
              <Route index element={<Browse />} />
              <Route path="browse" element={<Browse />} />
              <Route path="try-on" element={<TryOn />} />
              <Route path="try-on/:clothingId" element={<TryOn />} />
              <Route path="enhanced-try-on" element={<EnhancedTryOn />} />
              <Route path="enhanced-try-on/:clothingId" element={<EnhancedTryOn />} />
              <Route path="profile" element={<ProfilePage />} />
              <Route path="recommendations" element={<RecommendationsPage />} />
              <Route path="product/:id" element={<ProductDetailPage />} />
            </Route>
            
            {/* Legacy routes - redirect to new structure */}
            <Route path="/browse" element={<Navigate to="/app/browse" replace />} />
            <Route path="/try-on/:clothingId" element={<Navigate to={`/app/try-on/${window.location.pathname.split('/').pop()}`} replace />} />
            <Route path="/try-on" element={<Navigate to="/app/try-on" replace />} />
            <Route path="/enhanced-try-on/:clothingId" element={<Navigate to={`/app/enhanced-try-on/${window.location.pathname.split('/').pop()}`} replace />} />
            <Route path="/enhanced-try-on" element={<Navigate to="/app/enhanced-try-on" replace />} />
            <Route path="/profile" element={<Navigate to="/app/profile" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}

export default App