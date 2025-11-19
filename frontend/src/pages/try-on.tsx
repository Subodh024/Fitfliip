import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { AnimatedButton } from '@/components/ui/animated-button'
import { GlassCard } from '@/components/ui/glass-card'
import { ProgressBar } from '@/components/ui/progress-bar'
import { useToast } from '@/hooks/use-toast'
import { Upload, Camera, X, Sparkles, RefreshCw, Download, Share2, AlertCircle } from 'lucide-react'
import { vtonApi, TryOnResponse } from '@/lib/api'
import { useAuth } from '@/contexts/auth-context'

// TypeScript types for the component

interface ImagePreviewProps {
  image: File
  onRemove: () => void
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ image, onRemove }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    className="space-y-4"
  >
    <img
      src={URL.createObjectURL(image)}
      alt="User uploaded image"
      className="w-full h-48 object-cover rounded-lg shadow-lg"
    />
    <div className="flex items-center justify-between">
      <span className="text-sm text-muted-foreground truncate">
        {image.name}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={onRemove}
        className="hover:bg-destructive hover:text-destructive-foreground"
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  </motion.div>
)

export function TryOnPage() {
  // State management with proper TypeScript types
  const [userImage, setUserImage] = useState<File | null>(null)
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [progress, setProgress] = useState<number>(0)
  const [result, setResult] = useState<TryOnResponse | null>(null)
  const [dragActive, setDragActive] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  
  // Refs
  const imageInputRef = useRef<HTMLInputElement>(null)
  
  // Hooks
  const { toast } = useToast()
  const { user } = useAuth()

  // File validation function
  const validateImageFile = (file: File): string | null => {
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return 'Invalid file type. Please select a JPEG, PNG, or WebP image.'
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size > maxSize) {
      return 'File too large. Please select an image smaller than 10MB.'
    }

    return null
  }

  // Handle file selection
  const handleFileSelect = (file: File) => {
    setError(null)
    
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      toast({
        title: 'Invalid file',
        description: validationError,
        variant: 'destructive',
      })
      return
    }

    setUserImage(file)
    toast({
      title: 'Image uploaded',
      description: 'Your image has been uploaded successfully.',
    })
  }

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0])
    }
  }

  // Handle file input change
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  // Generate try-on function
  const handleGenerateTryOn = async () => {
    // Validation checks
    if (!userImage) {
      const errorMsg = 'Please select an image to generate virtual try-on.'
      setError(errorMsg)
      toast({
        title: 'Missing image',
        description: errorMsg,
        variant: 'destructive',
      })
      return
    }

    if (!user) {
      const errorMsg = 'Please log in to use the virtual try-on feature.'
      setError(errorMsg)
      toast({
        title: 'Authentication required',
        description: errorMsg,
        variant: 'destructive',
      })
      return
    }

    // Reset states
    setIsGenerating(true)
    setProgress(0)
    setResult(null)
    setError(null)

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 90) return prev
        return prev + Math.random() * 15
      })
    }, 300)

    try {
      // For general try-on, we need to create a temporary clothing item
      // This is a simplified approach - in a real app you'd have a clothing selection
      const response = await vtonApi.tryOn(
        user.userId, // User ID as number
        1, // Default clothing item ID - in real app this would be selected
        userImage ? URL.createObjectURL(userImage) : '' // Pass the uploaded image URL
      )
      
      clearInterval(progressInterval)
      setProgress(100)

      if (response.tryOnUrl) {
        setResult({
          userId: response.userId,
          clothingId: response.clothingId,
          tryOnUrl: response.tryOnUrl,
          message: response.message
        })
        toast({
          title: '🎉 Try-on generated!',
          description: 'Your virtual try-on is ready!',
        })
      } else {
        throw new Error(response.message || 'Failed to generate virtual try-on')
      }
    } catch (error: any) {
      clearInterval(progressInterval)
      console.error('Try-on generation error:', error)
      
      const errorMsg = error.message || 'Failed to generate virtual try-on. Please try again.'
      setError(errorMsg)
      
      toast({
        title: 'Generation failed',
        description: errorMsg,
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
      setProgress(0)
    }
  }

  // Download result image
  const handleDownload = () => {
    if (result?.tryOnUrl) {
      const link = document.createElement('a')
      link.href = result.tryOnUrl
      link.download = 'virtual-try-on.png'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      toast({
        title: 'Download started',
        description: 'Your virtual try-on image is being downloaded.',
      })
    }
  }

  // Share result image
  const handleShare = async () => {
    if (result?.tryOnUrl && navigator.share) {
      try {
        // Convert data URL to blob
        const response = await fetch(result.tryOnUrl)
        const blob = await response.blob()
        const file = new File([blob], 'virtual-try-on.png', { type: 'image/png' })
        
        await navigator.share({
          title: 'My Virtual Try-On',
          text: 'Check out my virtual try-on from FitFlip!',
          files: [file],
        })
      } catch (error) {
        console.error('Error sharing:', error)
        toast({
          title: 'Share failed',
          description: 'Unable to share the image.',
          variant: 'destructive',
        })
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(result?.tryOnUrl || '')
        toast({
          title: 'Link copied',
          description: 'Try-on image link copied to clipboard.',
        })
      } catch (error) {
        toast({
          title: 'Share not available',
          description: 'Sharing is not supported on this device.',
          variant: 'destructive',
        })
      }
    }
  }

  // Reset function
  const handleReset = () => {
    setUserImage(null)
    setResult(null)
    setError(null)
    setProgress(0)
    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Virtual Try-On
            </h1>
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <p className="text-muted-foreground text-lg">
            Upload your photo to see how clothes look on you using LightX AI
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Image Upload */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Image Upload Section */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Camera className="h-5 w-5 text-primary" />
                Upload Your Photo
              </h3>
              
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
                  dragActive
                    ? 'border-primary bg-primary/10 scale-105'
                    : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-primary/5'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                {userImage ? (
                  <ImagePreview 
                    image={userImage} 
                    onRemove={() => setUserImage(null)} 
                  />
                ) : (
                  <div className="space-y-4">
                    <Upload className="mx-auto h-12 w-12 text-primary" />
                    <div>
                      <h4 className="font-medium">Upload your photo</h4>
                      <p className="text-sm text-muted-foreground">
                        Drag & drop or click to browse
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Supports JPEG, PNG, WebP (max 10MB)
                      </p>
                    </div>
                    <AnimatedButton
                      variant="glass"
                      onClick={() => imageInputRef.current?.click()}
                    >
                      Choose Photo
                    </AnimatedButton>
                  </div>
                )}
                
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileInputChange}
                  className="hidden"
                />
              </div>

              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-destructive"
                >
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm">{error}</span>
                </motion.div>
              )}
            </GlassCard>

            {/* Generate Button */}
            <AnimatedButton
              onClick={handleGenerateTryOn}
              disabled={!userImage || isGenerating}
              loading={isGenerating}
              className="w-full"
              variant="glow"
              icon={<Sparkles className="h-4 w-4" />}
            >
              {isGenerating ? 'Generating Try-On...' : 'Generate Virtual Try-On'}
            </AnimatedButton>

            {/* Reset Button */}
            {(userImage || result) && (
              <Button
                onClick={handleReset}
                variant="outline"
                className="w-full"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            )}
          </motion.div>

          {/* Right Column - Results */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Progress Bar */}
            <AnimatePresence>
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <GlassCard className="p-6">
                    <div className="text-center mb-4">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="mx-auto w-8 h-8 mb-2"
                      >
                        <RefreshCw className="h-8 w-8 text-primary" />
                      </motion.div>
                      <h3 className="text-lg font-semibold">Generating Your Try-On</h3>
                      <p className="text-muted-foreground">
                        Using LightX AI technology
                      </p>
                    </div>
                    <ProgressBar 
                      value={progress} 
                      color="primary" 
                      size="lg"
                      animated
                    />
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results */}
            <AnimatePresence>
              {result && result.tryOnUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  <GlassCard className="p-6">
                    <div className="text-center mb-4">
                      <h3 className="text-lg font-semibold mb-2">Your Virtual Try-On</h3>
                      <p className="text-muted-foreground">
                        Generated using LightX AI
                      </p>
                    </div>
                    
                    <div className="space-y-4">
                      <img
                        src={result.tryOnUrl}
                        alt="Virtual Try-On Result"
                        className="w-full rounded-lg shadow-lg"
                      />
                      
                      <div className="flex gap-3">
                        <AnimatedButton
                          onClick={handleDownload}
                          variant="glass"
                          className="flex-1"
                          icon={<Download className="h-4 w-4" />}
                        >
                          Download
                        </AnimatedButton>
                        <AnimatedButton
                          onClick={handleShare}
                          variant="glass"
                          className="flex-1"
                          icon={<Share2 className="h-4 w-4" />}
                        >
                          Share
                        </AnimatedButton>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tips */}
            <GlassCard className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Tips for Best Results
              </h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Use clear, well-lit photos with good contrast
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Ensure the person is clearly visible in the image
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Avoid complex backgrounds or multiple people
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Use high-resolution images for better quality
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                  Processing may take 1-5 minutes depending on your hardware
                </li>
              </ul>
            </GlassCard>
          </motion.div>
        </div>
      </motion.div>
    </div>
  )
}