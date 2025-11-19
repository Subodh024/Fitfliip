import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/auth-context'

interface PhotoRequiredGuardProps {
  children: React.ReactNode
}

export function PhotoRequiredGuard({ children }: PhotoRequiredGuardProps) {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    // Check if user is logged in and doesn't have a photo
    if (user && !user.photoUrl) {
      navigate('/profile/setup')
    }
  }, [user, navigate])

  // If user doesn't have a photo, don't render children
  if (user && !user.photoUrl) {
    return null
  }

  return <>{children}</>
}
