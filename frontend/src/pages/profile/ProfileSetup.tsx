import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Upload, Camera, User, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { vtonApi } from '@/lib/api'
import { useAuth } from '@/contexts/auth-context'
import { AxiosError } from 'axios'

export function ProfileSetup() {
  const [userFile, setUserFile] = useState<File | null>(null)
  const [clothingFile, setClothingFile] = useState<File | null>(null)
  const [userPreviewUrl, setUserPreviewUrl] = useState<string | null>(null)
  const [clothingPreviewUrl, setClothingPreviewUrl] = useState<string | null>(null)
  const [tryOnUrl, setTryOnUrl] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  
  // New state for clothing parameters
  const [brandId, setBrandId] = useState<number | undefined>(undefined)
  const [sizes, setSizes] = useState<string[]>([])
  const [category, setCategory] = useState<string>('')
  const [color, setColor] = useState<string>('')
  
  const userFileInputRef = useRef<HTMLInputElement>(null)
  const clothingFileInputRef = useRef<HTMLInputElement>(null)
  const { user, updateUser } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const handleFileSelect = (type: 'user' | 'clothing') => (event: React.ChangeEvent<HTMLInputElement>) => {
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
      if (type === 'user') {
        setUserFile(file)
        setUserPreviewUrl(URL.createObjectURL(file))
      } else {
        setClothingFile(file)
        setClothingPreviewUrl(URL.createObjectURL(file))
      }
    }
  }

  const handleUpload = async () => {
    if (!userFile || !user) return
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

      const response = await vtonApi.uploadPhoto(user.userId, userFile)
      clearInterval(progressInterval)
      setUploadProgress(100)

      if (user && response.photoUrl) {
        updateUser({ ...user, photoUrl: response.photoUrl })
      }

      setTimeout(() => {
        setIsComplete(true)
        toast({
          title: 'Upload Successful!',
          description: 'Your photo has been saved. Try-on ready if clothing provided.',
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
    navigate('/swipe')
  }

  const handleRetake = (type: 'user' | 'clothing') => () => {
    if (type === 'user') {
      setUserFile(null)
      setUserPreviewUrl(null)
      if (userFileInputRef.current) userFileInputRef.current.value = ''
    } else {
      setClothingFile(null)
      setClothingPreviewUrl(null)
      if (clothingFileInputRef.current) clothingFileInputRef.current.value = ''
    }
    setTryOnUrl(null)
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
                : 'Upload a photo of yourself and optionally a clothing item for try-on'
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
                        onClick={handleRetake('user')}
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
                    onChange={handleFileSelect('user')}
                    className="hidden"
                  />
                </div>

                {/* Clothing Image Upload */}
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Clothing Item (Optional)</p>
                  {!clothingPreviewUrl ? (
                    <div
                      onClick={() => clothingFileInputRef.current?.click()}
                      className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"
                    >
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium text-gray-900 mb-2">Upload clothing item</p>
                      <p className="text-sm text-gray-500">JPG, PNG up to 10MB</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <img src={clothingPreviewUrl} alt="Clothing Preview" className="w-full h-64 object-cover rounded-lg" />
                      <Button
                        onClick={handleRetake('clothing')}
                        variant="secondary"
                        size="sm"
                        className="absolute top-2 right-2 bg-white/80 hover:bg-white"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                  <input
                    ref={clothingFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect('clothing')}
                    className="hidden"
                  />
                </div>

                {/* Clothing Details - Only show when clothing image is uploaded */}
                {clothingPreviewUrl && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <h3 className="text-sm font-medium text-gray-700">Clothing Details</h3>
                    
                    {/* Brand Selection */}
                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand</Label>
                      <Select value={brandId?.toString()} onValueChange={(value) => setBrandId(parseInt(value))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a brand" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Brand 1</SelectItem>
                          <SelectItem value="2">Brand 2</SelectItem>
                          <SelectItem value="3">Brand 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Size Selection */}
                    <div className="space-y-2">
                      <Label>Available Sizes</Label>
                      <div className="flex flex-wrap gap-2">
                        {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                          <Button
                            key={size}
                            type="button"
                            variant={sizes.includes(size) ? "default" : "outline"}
                            size="sm"
                            onClick={() => {
                              setSizes(prev => 
                                prev.includes(size) 
                                  ? prev.filter(s => s !== size)
                                  : [...prev, size]
                              )
                            }}
                            className="h-8"
                          >
                            {size}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Category */}
                    <div className="space-y-2">
                      <Label htmlFor="category">Category</Label>
                      <Select value={category} onValueChange={setCategory}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Activewear">Activewear</SelectItem>
                          <SelectItem value="Casual">Casual</SelectItem>
                          <SelectItem value="Formal">Formal</SelectItem>
                          <SelectItem value="Streetwear">Streetwear</SelectItem>
                          <SelectItem value="Vintage">Vintage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Color */}
                    <div className="space-y-2">
                      <Label htmlFor="color">Color</Label>
                      <Input
                        id="color"
                        type="text"
                        placeholder="e.g., Black, Navy, Red"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                      />
                    </div>
                  </div>
                )}

                {/* Try-On Result */}
                {tryOnUrl && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-gray-700">Try-On Result</p>
                    <img src={tryOnUrl} alt="Try-On Preview" className="w-full h-64 object-cover rounded-lg" />
                  </div>
                )}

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
                      Upload Photo{clothingFile ? ' and Try-On' : ''}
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

export default ProfileSetup