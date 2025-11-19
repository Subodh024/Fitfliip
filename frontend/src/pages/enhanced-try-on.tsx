import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AppLayout } from '../components/layout/app-layout';
import { InteractiveControls } from '../components/try-on/interactive-controls';
import { MultiItemTryOn } from '../components/try-on/multi-item-try-on';
import { SizeComparison } from '../components/try-on/size-comparison';
import { QuickPurchase } from '../components/e-commerce/quick-purchase';
import { ShareTryOn } from '../components/social/share-try-on';
import { RecommendationEngine } from '../components/recommendations/recommendation-engine';
import { Button } from '../components/ui/button';

interface ClothingItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  imageUrl: string;
  price: number;
  sizes: string[];
}

export const EnhancedTryOn: React.FC = () => {
  const { clothingId } = useParams<{ clothingId: string }>();
  const navigate = useNavigate();
  
  const [selectedItems, setSelectedItems] = useState<ClothingItem[]>([]);
  const [currentItem, setCurrentItem] = useState<ClothingItem | null>(null);
  const [tryOnImage, setTryOnImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [lighting, setLighting] = useState<number>(50);
  
  // Mock user preferences for demonstration
  const userPreferences = {
    favoriteCategories: ['Tops', 'Dresses'],
    favoriteBrands: ['Zara', 'H&M'],
    favoriteColors: ['Black', 'Blue'],
    styleTypes: ['Casual', 'Formal']
  };
  
  // Mock user measurements for demonstration
  const userMeasurements = {
    height: 170,
    weight: 65,
    bodyShape: 'Hourglass'
  };
  
  // Mock clothing items for demonstration
  const mockClothingItems: ClothingItem[] = [
    {
      id: '1',
      name: 'Floral Summer Dress',
      brand: 'Zara',
      category: 'Dresses',
      imageUrl: '/assets/images/floral-dress.jpg',
      price: 49.99,
      sizes: ['XS', 'S', 'M', 'L']
    },
    {
      id: '2',
      name: 'Classic White Shirt',
      brand: 'H&M',
      category: 'Tops',
      imageUrl: '/assets/images/white-shirt.jpg',
      price: 29.99,
      sizes: ['S', 'M', 'L', 'XL']
    },
    {
      id: '3',
      name: 'Black Skinny Jeans',
      brand: 'Levi\'s',
      category: 'Pants',
      imageUrl: '/assets/images/black-jeans.jpg',
      price: 59.99,
      sizes: ['28', '30', '32', '34']
    }
  ];
  
  useEffect(() => {
    // Simulate fetching the clothing item based on ID
    if (clothingId) {
      const item = mockClothingItems.find(item => item.id === clothingId);
      if (item) {
        setCurrentItem(item);
        setSelectedItems([item]);
      }
    }
  }, [clothingId]);
  
  const handleTryOn = async () => {
    if (selectedItems.length === 0) return;
    
    setLoading(true);
    try {
      // Simulate API call to generate try-on image
      await new Promise(resolve => setTimeout(resolve, 1500));
      // In a real implementation, this would be the URL returned from the backend
      setTryOnImage('/assets/images/try-on-result.jpg');
    } catch (error) {
      console.error('Error generating try-on:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setLighting(50);
  };
  
  const handleSelectRecommendedItem = (item: ClothingItem) => {
    navigate(`/try-on/${item.id}`);
  };
  
  return (
    <AppLayout>
      <div className="py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left column: Try-on controls and options */}
          <div className="lg:col-span-1 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-gray-100">
                Virtual Try-On
              </h1>
              
              <MultiItemTryOn
                availableItems={mockClothingItems}
                onItemsSelected={setSelectedItems}
                onTryOn={handleTryOn}
                selectedItems={selectedItems}
              />
              
              <div className="mt-6">
                <InteractiveControls
                  onZoomChange={setZoom}
                  onRotateChange={setRotation}
                  onLightingChange={setLighting}
                  onReset={handleReset}
                />
              </div>
              
              {currentItem && (
                <div className="mt-6">
                  <SizeComparison
                    item={currentItem}
                    userMeasurements={userMeasurements}
                  />
                </div>
              )}
            </motion.div>
          </div>
          
          {/* Center/Right columns: Try-on result and actions */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <div className="relative aspect-[3/4] w-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                {loading ? (
                  <div className="flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500"></div>
                    <p className="mt-4 text-gray-600 dark:text-gray-300">Generating your try-on...</p>
                  </div>
                ) : tryOnImage ? (
                  <div 
                    className="w-full h-full relative"
                    style={{
                      transform: `scale(${zoom}) rotate(${rotation}deg)`,
                      filter: `brightness(${lighting}%)`
                    }}
                  >
                    <img
                      src={tryOnImage}
                      alt="Virtual try-on result"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-8 text-center">
                    <svg className="w-16 h-16 text-gray-400 dark:text-gray-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <p className="text-gray-600 dark:text-gray-300">Select items and click "Try On" to see how they look on you</p>
                    <Button 
                      className="mt-4"
                      onClick={handleTryOn}
                      disabled={selectedItems.length === 0}
                    >
                      Generate Try-On
                    </Button>
                  </div>
                )}
              </div>
              
              {tryOnImage && (
                <div className="p-4 flex flex-wrap gap-4 justify-between items-center">
                  <ShareTryOn 
                    imageUrl={tryOnImage}
                    title="Check out my virtual try-on with FitFlip!" 
                  />
                  
                  {currentItem && (
                    <QuickPurchase 
                      item={currentItem}
                      onAddToCart={(item: ClothingItem, size: string, quantity: number) => {
                        console.log('Added to cart:', item, size, quantity);
                        // In a real app, this would call an API to add to cart
                      }}
                    />
                  )}
                </div>
              )}
            </motion.div>
            
            {/* Recommendations section */}
            <div className="mt-12">
              <RecommendationEngine
                userPreferences={userPreferences}
                userMeasurements={userMeasurements}
                onSelectItem={(item) => handleSelectRecommendedItem(item as ClothingItem)}
              />
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};