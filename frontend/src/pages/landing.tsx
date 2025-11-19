import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuthStore } from '@/contexts/AuthContext'

export function LandingPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [isLoading, setIsLoading] = useState(false)

  const handleSignUp = () => {
    setIsLoading(true)
    // Navigate to profile setup for new users
    navigate('/setup')
  }

  const handleLogin = () => {
    setIsLoading(true)
    // For demo purposes, create a demo user and navigate to app
    const demoUser = {
      id: 1,
      email: 'demo@fitflip.com',
      name: 'Demo User',
      // No photoUrl means they'll be redirected to profile setup
    }
    setUser(demoUser)
    navigate('/setup')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-500 to-purple-600 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and App Name */}
        <div className="text-center mb-8">
          <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-blue-600 font-bold text-4xl">F</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">FitFlip</h1>
          <p className="text-white/80 text-lg">
            Virtual try-on for your perfect style
          </p>
        </div>

        {/* Main Card */}
        <Card className="w-full shadow-xl">
          <CardContent className="p-6">
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-2xl font-semibold">Welcome to FitFlip</h2>
                <p className="text-gray-500 mt-1">
                  Try on clothes virtually before you buy
                </p>
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full h-12 text-lg" 
                  onClick={handleSignUp}
                  disabled={isLoading}
                >
                  Create Account
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full h-12 text-lg"
                  onClick={handleLogin}
                  disabled={isLoading}
                >
                  Login
                </Button>
              </div>

              <div className="text-center text-sm text-gray-500">
                By continuing, you agree to our Terms of Service and Privacy Policy
              </div>
            </div>
          </CardContent>
        </Card>

        {/* App Features */}
        <div className="mt-8 grid grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white">
            <div className="text-xl mb-1">Virtual Try-On</div>
            <p className="text-sm text-white/80">See how clothes look on you before buying</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white">
            <div className="text-xl mb-1">Smart Recommendations</div>
            <p className="text-sm text-white/80">Discover styles that match your preferences</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white">
            <div className="text-xl mb-1">Save Favorites</div>
            <p className="text-sm text-white/80">Keep track of items you love</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-white">
            <div className="text-xl mb-1">Share Your Style</div>
            <p className="text-sm text-white/80">Show off your virtual outfits</p>
          </div>
        </div>
      </div>
    </div>
  )
}