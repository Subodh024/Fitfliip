import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, Camera, User, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { useToast } from '../components/ui/use-toast'
import { vtonApi } from '../lib/api/vtonApi'
import { useAuthStore } from '../contexts/AuthContext'
import { AxiosError } from 'axios'

export function ProfileSetup() {
  const [userFile, setUserFile] = useState<File | null>(null)
  const [userPreviewUrl, setUserPreviewUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const userFileInputRef = useRef<HTMLInputElement>(null)
  const { user, setUser } = useAuthStore()
  const { toast } = useToast()
  const navigate = useNavigate()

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
      setUserFile(file)
      setUserPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleUpload = async () => {
    if (!userFile || !user) {
      toast({
        title: 'Photo Required',
        description: 'Please upload a photo to continue with profile setup',
        variant: 'destructive',
      })
      return
    }
    setIsUploading(true)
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

      const response = await vtonApi.uploadPhoto(user.id, userFile)
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (user && response.photoUrl) {
        setUser({ ...user, photoUrl: response.photoUrl })
      }

      setTimeout(() => {
        setIsComplete(true)
        toast({
          title: 'Upload Successful!',
          description: 'Your profile photo has been saved. You can now try on clothes!',
        })
      }, 500)
    } catch (error) {
      let errorMessage = 'Failed to upload photo. Please try again.'
      if (error instanceof AxiosError && error.response?.data?.error) {
        errorMessage = error.response.data.error
      }
      toast({
        title: 'Upload Failed',
        description: errorMessage,
        variant: 'destructive',
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleContinue = () => {
    navigate('/browse')
  }

  const handleRetake = () => {
    setUserFile(null)
    setUserPreviewUrl(null)
    if (userFileInputRef.current) userFileInputRef.current.value = ''
    setIsComplete(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-purple-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              {isComplete ? 'Setup Complete!' : 'Setup Your Profile'}
            </CardTitle>
            <CardDescription>
              {isComplete 
                ? 'Your profile is ready for virtual try-on'
                : 'Upload a clear photo of yourself for virtual try-on'
              }
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {!isComplete ? (
              <>
                {/* User Image Upload */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Your Photo</p>
                  {!userPreviewUrl ? (
                    <div
                      onClick={() => userFileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"
                    >
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium text-gray-900 mb-2">Upload your photo</p>
                      <p className="text-sm text-gray-500">JPG, PNG up to 10MB</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <img src={userPreviewUrl} alt="User Preview" className="w-full h-64 object-cover rounded-lg" />
                      <Button
                        onClick={handleRetake}
                        variant="secondary"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <input
                    ref={userFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                {/* Upload Progress */}
                {isUploading && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Uploading...</span>
                      <span className="text-gray-600">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="w-full" />
                  </div>
                )}

                {/* Tips */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">Tips for best results:</p>
                      <ul className="space-y-1 text-blue-700">
                        <li>• Use good lighting</li>
                        <li>• Face the camera directly</li>
                        <li>• Include your upper body</li>
                        <li>• Avoid busy backgrounds</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Upload Button */}
                <Button
                  onClick={handleUpload}
                  disabled={!userFile || isUploading}
                  className="w-full h-12 text-lg"
                >
                  {isUploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5 mr-2" />
                      Upload Photo
                    </>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
                </motion.div>
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-gray-900">Setup Complete!</h3>
                  <p className="text-gray-600">Your profile is ready. Start exploring our catalog!</p>
                </div>
                <Button
                  onClick={handleContinue}
                  className="w-full h-12 text-lg bg-purple-600 hover:bg-purple-700"
                >
                  Start Shopping
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}


