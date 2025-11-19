import React, { useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
  Dimensions,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'

const { width, height } = Dimensions.get('window')

interface TryOnResult {
  success: boolean
  message: string
  imageData?: string
}

export default function TryOnScreen() {
  const [personImage, setPersonImage] = useState<string | null>(null)
  const [clothImage, setClothImage] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [result, setResult] = useState<TryOnResult | null>(null)

  const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080/api'

  const pickImage = async (type: 'person' | 'cloth') => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0]) {
        if (type === 'person') {
          setPersonImage(result.assets[0].uri)
        } else {
          setClothImage(result.assets[0].uri)
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image')
    }
  }

  const generateTryOn = async () => {
    if (!personImage || !clothImage) {
      Alert.alert('Missing Images', 'Please select both a person image and a clothing image.')
      return
    }

    setIsGenerating(true)
    setResult(null)

    try {
      // Create FormData for the new VTON API
      const formData = new FormData()
      
      // Add user ID (you might want to get this from auth context)
      formData.append('userId', '1') // Replace with actual user ID
      formData.append('itemId', '1') // Use item ID 1 for general try-on
      
      // Add person image
      formData.append('images', {
        uri: personImage,
        type: 'image/jpeg',
        name: 'person.jpg',
      } as any)
      
      // Add cloth image
      formData.append('images', {
        uri: clothImage,
        type: 'image/jpeg',
        name: 'cloth.jpg',
      } as any)

      const response = await fetch(`${API_BASE_URL}/vton/try-on`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      const data = await response.json()

      if (data.success && data.tryOnUrl) {
        setResult(data)
        Alert.alert('Success', 'Virtual try-on generated successfully!')
      } else {
        throw new Error(data.message || 'Failed to generate virtual try-on')
      }
    } catch (error: any) {
      console.error('Try-on generation error:', error)
      Alert.alert('Error', error.message || 'Failed to generate virtual try-on. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  const resetImages = () => {
    setPersonImage(null)
    setClothImage(null)
    setResult(null)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.header}
      >
        <Text style={styles.title}>Virtual Try-On</Text>
        <Text style={styles.subtitle}>Upload your photo and clothing item</Text>
      </LinearGradient>

      <View style={styles.uploadSection}>
        {/* Person Image Upload */}
        <View style={styles.uploadCard}>
          <Text style={styles.uploadTitle}>Your Photo</Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => pickImage('person')}
            disabled={isGenerating}
          >
            {personImage ? (
              <Image source={{ uri: personImage }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Ionicons name="camera" size={40} color="#667eea" />
                <Text style={styles.uploadText}>Tap to select photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Clothing Image Upload */}
        <View style={styles.uploadCard}>
          <Text style={styles.uploadTitle}>Clothing Item</Text>
          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => pickImage('cloth')}
            disabled={isGenerating}
          >
            {clothImage ? (
              <Image source={{ uri: clothImage }} style={styles.uploadedImage} />
            ) : (
              <View style={styles.uploadPlaceholder}>
                <Ionicons name="shirt" size={40} color="#667eea" />
                <Text style={styles.uploadText}>Tap to select clothing</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Generate Button */}
      <TouchableOpacity
        style={[
          styles.generateButton,
          (!personImage || !clothImage || isGenerating) && styles.generateButtonDisabled
        ]}
        onPress={generateTryOn}
        disabled={!personImage || !clothImage || isGenerating}
      >
        {isGenerating ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#fff" size="small" />
            <Text style={styles.generateButtonText}>Generating...</Text>
          </View>
        ) : (
          <View style={styles.generateButtonContent}>
            <Ionicons name="sparkles" size={20} color="#fff" />
            <Text style={styles.generateButtonText}>Generate Try-On</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Results */}
      {result && result.success && result.tryOnUrl && (
        <View style={styles.resultSection}>
          <Text style={styles.resultTitle}>Your Virtual Try-On</Text>
          <Image
            source={{ uri: result.tryOnUrl }}
            style={styles.resultImage}
            resizeMode="contain"
          />
          <View style={styles.resultActions}>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="download" size={20} color="#667eea" />
              <Text style={styles.actionButtonText}>Save</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="share" size={20} color="#667eea" />
              <Text style={styles.actionButtonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton} onPress={resetImages}>
              <Ionicons name="refresh" size={20} color="#667eea" />
              <Text style={styles.actionButtonText}>New</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.tipsTitle}>Tips for Best Results</Text>
        <View style={styles.tipsList}>
          <Text style={styles.tipItem}>• Use clear, well-lit photos</Text>
          <Text style={styles.tipItem}>• Ensure good contrast between person and background</Text>
          <Text style={styles.tipItem}>• Use high-quality clothing images</Text>
          <Text style={styles.tipItem}>• Avoid complex patterns or textures</Text>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    paddingBottom: 100,
  },
  header: {
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#e2e8f0',
    textAlign: 'center',
  },
  uploadSection: {
    padding: 20,
    gap: 20,
  },
  uploadCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 16,
  },
  uploadButton: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderStyle: 'dashed',
  },
  uploadText: {
    marginTop: 8,
    fontSize: 16,
    color: '#64748b',
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
  },
  generateButton: {
    margin: 20,
    backgroundColor: '#667eea',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  generateButtonDisabled: {
    backgroundColor: '#94a3b8',
    shadowOpacity: 0.1,
  },
  generateButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  resultSection: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 16,
  },
  resultImage: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 16,
  },
  resultActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  actionButtonText: {
    color: '#667eea',
    fontWeight: '500',
  },
  tipsSection: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 12,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
})
