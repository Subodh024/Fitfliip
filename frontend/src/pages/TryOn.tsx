import { useState, useRef, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, ArrowLeft, Download, Share2, RotateCcw } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { useToast } from '../components/ui/use-toast'
import { vtonApi, LightXResponse } from '../lib/api/vtonApi'
import { useAuthStore } from '../contexts/AuthContext'
import { AxiosError } from 'axios'

export function TryOn() {
  const { clothingId } = useParams<{ clothingId: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const { toast } = useToast()
  
  const [tryOnUrl, setTryOnUrl] = useState<string | null>(searchParams.get('tryOnUrl'))
  const [clothingFile, setClothingFile] = useState<File | null>(null)
  const [clothingPreviewUrl, setClothingPreviewUrl] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const clothingFileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (clothingId && !tryOnUrl) {
      // Generate try-on for specific clothing item
      generateTryOnForClothing(parseInt(clothingId))
    }
  }, [clothingId, tryOnUrl])

  const generateTryOnForClothing = async (clothingId: number) => {
    if (!user) return
    
    setIsGenerating(true)
    try {
      const response = await vtonApi.tryOn(
        user.id,
        clothingId,
        user.photoUrl || ''
      )
      
      if (response.tryOnUrl) {
        setTryOnUrl(response.tryOnUrl)
      }
    } catch (error) {
      toast({
        title: 'Try-On Failed',
        description: 'Failed to generate try-on. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Invalid File Type',
          description: 'Please select an image file (JPG, PNG, etc.)',
          variant: 'destructive',
        })
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: 'File Too Large',
          description: 'Please select an image smaller than 10MB',
          variant: 'destructive',
        })
        return
      }
      setClothingFile(file)
      setClothingPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleGalleryUpload = async () => {
    if (!clothingFile || !user) return
    
    setIsGenerating(true)
    setUploadProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response: LightXResponse = await vtonApi.tryOnFromGallery(user.id, clothingFile)
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (response.status === 'success' && response.image) {
        // Convert base64 to data URL for display
        const base64Image = `data:image/png;base64,${response.image}`
        setTryOnUrl(base64Image)
        toast({
          title: 'Try-On Generated!',
          description: 'Your virtual try-on is ready.',
        })
      } else if (response.status === 'error') {
        throw new Error(response.error || 'Try-on generation failed')
      }
    } catch (error) {
      let errorMessage = 'Failed to generate try-on. Please try again.'
      if (error instanceof AxiosError && error.response?.data?.error) {
        errorMessage = error.response.data.error
      }
      toast({
        title: 'Try-On Failed',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsGenerating(false)
    }
  }

  const handleRetake = () => {
    setClothingFile(null)
    setClothingPreviewUrl(null)
    if (clothingFileInputRef.current) clothingFileInputRef.current.value = ''
  }

  const handleDownload = () => {
    if (tryOnUrl) {
      const link = document.createElement('a')
      link.href = tryOnUrl
      link.download = `fitflip-tryon-${Date.now()}.png`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleShare = async () => {
    if (tryOnUrl && navigator.share) {
      try {
        await navigator.share({
          title: 'My FitFlip Try-On',
          text: 'Check out my virtual try-on!',
          url: tryOnUrl,
        })
      } catch (error) {
        // Fallback to copying URL
        navigator.clipboard.writeText(tryOnUrl)
        toast({
          title: 'Link Copied',
          description: 'Try-on link copied to clipboard.',
        })
      }
    } else if (tryOnUrl) {
      navigator.clipboard.writeText(tryOnUrl)
      toast({
        title: 'Link Copied',
        description: 'Try-on link copied to clipboard.',
      })
    }
  }

  const handleBack = () => {
    navigate('/browse')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-4">
          <Button
            onClick={handleBack}
            variant="outline"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            {clothingId ? 'Try-On Result' : 'Gallery Upload'}
          </h1>
        </div>
      </div>

      <div className="px-4 pb-20">
        {!clothingId && !tryOnUrl && (
          /* Gallery Upload Section */
          <Card>
            <CardHeader>
              <CardTitle>Upload from Gallery</CardTitle>
              <CardDescription>
                Upload a clothing image from your gallery to try it on
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Clothing Image Upload */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Clothing Image</p>
                {!clothingPreviewUrl ? (
                  <div
                    onClick={() => clothingFileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"
                  >
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">Upload clothing image</p>
                    <p className="text-sm text-gray-500">JPG, PNG up to 10MB</p>
                  </div>
                ) : (
                  <div className="relative">
                    <img src={clothingPreviewUrl} alt="Clothing Preview" className="w-full h-64 object-cover rounded-lg" />
                    <Button
                      onClick={handleRetake}
                      variant="secondary"
                      size="sm"
                      className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </Button>
                  </div>
                )}
                <input
                  ref={clothingFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              {/* Upload Progress */}
              {isGenerating && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Generating try-on...</span>
                    <span className="text-gray-600">{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="w-full" />
                </div>
              )}

              {/* Upload Button */}
              <Button
                onClick={handleGalleryUpload}
                disabled={!clothingFile || isGenerating}
                className="w-full h-12 text-lg"
              >
                {isGenerating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 mr-2" />
                    Generate Try-On
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Try-On Result */}
        {tryOnUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Your Try-On Result</CardTitle>
                <CardDescription>
                  Here's how you look in this outfit!
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="relative">
                  <img
                    src={tryOnUrl}
                    alt="Try-On Result"
                    className="w-full h-auto rounded-lg shadow-lg"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button
                    onClick={handleDownload}
                    variant="outline"
                    className="flex-1"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button
                    onClick={handleShare}
                    variant="outline"
                    className="flex-1"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>

                {/* Tips */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">💡 Tips:</p>
                    <ul className="space-y-1 text-blue-700">
                      <li>• Download your try-on to save it</li>
                      <li>• Share with friends for feedback</li>
                      <li>• Try different angles for better results</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Loading State */}
        {isGenerating && !tryOnUrl && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Generating your virtual try-on...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}


