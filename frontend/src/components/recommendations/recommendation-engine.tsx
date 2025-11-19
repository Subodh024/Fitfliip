import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/button';

interface ClothingItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  imageUrl: string;
  price: number;
}

interface RecommendationEngineProps {
  userPreferences?: {
    favoriteCategories?: string[];
    favoriteBrands?: string[];
    favoriteColors?: string[];
    styleTypes?: string[];
  };
  userMeasurements?: {
    height?: number;
    weight?: number;
    bodyShape?: string;
  };
  purchaseHistory?: ClothingItem[];
  onSelectItem?: (item: ClothingItem) => void;
}

export const RecommendationEngine: React.FC<RecommendationEngineProps> = ({
  userPreferences,
  userMeasurements,
  purchaseHistory,
  onSelectItem,
}) => {
  const [recommendations, setRecommendations] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeFilter, setActiveFilter] = useState<string>('forYou');

  // Mock data for demonstration
  const mockRecommendations: Record<string, ClothingItem[]> = {
    forYou: [
      {
        id: '1',
        name: 'Slim Fit Jeans',
        brand: 'Levi\'s',
        category: 'Pants',
        imageUrl: '/assets/images/slim-fit-jeans.jpg',
        price: 79.99
      },
      {
        id: '2',
        name: 'Cotton T-Shirt',
        brand: 'Gap',
        category: 'Tops',
        imageUrl: '/assets/images/cotton-tshirt.jpg',
        price: 24.99
      },
      {
        id: '3',
        name: 'Leather Jacket',
        brand: 'Zara',
        category: 'Outerwear',
        imageUrl: '/assets/images/leather-jacket.jpg',
        price: 149.99
      }
    ],
    trending: [
      {
        id: '4',
        name: 'Oversized Sweater',
        brand: 'H&M',
        category: 'Tops',
        imageUrl: '/assets/images/oversized-sweater.jpg',
        price: 39.99
      },
      {
        id: '5',
        name: 'Cargo Pants',
        brand: 'Urban Outfitters',
        category: 'Pants',
        imageUrl: '/assets/images/cargo-pants.jpg',
        price: 59.99
      }
    ],
    recentlyViewed: [
      {
        id: '6',
        name: 'Denim Jacket',
        brand: 'Levi\'s',
        category: 'Outerwear',
        imageUrl: '/assets/images/denim-jacket.jpg',
        price: 89.99
      }
    ]
  };

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        // In a real implementation, this would be an API call using the user data
        // For now, we'll simulate a delay and use mock data
        await new Promise(resolve => setTimeout(resolve, 800));
        setRecommendations(mockRecommendations[activeFilter]);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [activeFilter, userPreferences, userMeasurements, purchaseHistory]);

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
  };

  const handleSelectItem = (item: ClothingItem) => {
    if (onSelectItem) {
      onSelectItem(item);
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Recommended for You
        </h2>
        <div className="flex space-x-2">
          <Button
            variant={activeFilter === 'forYou' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleFilterChange('forYou')}
          >
            For You
          </Button>
          <Button
            variant={activeFilter === 'trending' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleFilterChange('trending')}
          >
            Trending
          </Button>
          <Button
            variant={activeFilter === 'recentlyViewed' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleFilterChange('recentlyViewed')}
          >
            Recently Viewed
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {recommendations.map((item) => (
            <motion.div
              key={item.id}
              className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300"
              whileHover={{ y: -5 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => handleSelectItem(item)}
            >
              <div className="h-48 bg-gray-200 dark:bg-gray-700 relative">
                <div className="absolute inset-0 flex items-center justify-center text-gray-500 dark:text-gray-400">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span>Image not available</span>
                  )}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{item.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.brand}</p>
                <div className="flex justify-between items-center mt-2">
                  <span className="font-bold text-gray-900 dark:text-gray-100">${item.price.toFixed(2)}</span>
                  <Button size="sm" onClick={(e) => {
                    e.stopPropagation();
                    handleSelectItem(item);
                  }}>
                    Try On
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};