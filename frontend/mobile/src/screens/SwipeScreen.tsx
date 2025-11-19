import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import SwipeCard from '../components/SwipeCard';

// Sample data - in a real app, this would come from an API
const SAMPLE_ITEMS = [
  {
    id: 1,
    name: 'Casual T-Shirt',
    brand: 'FitFlip',
    price: '$29.99',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 2,
    name: 'Denim Jacket',
    brand: 'StyleCo',
    price: '$89.99',
    image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 3,
    name: 'Summer Dress',
    brand: 'Trendy',
    price: '$49.99',
    image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 4,
    name: 'Slim Fit Jeans',
    brand: 'DenimX',
    price: '$59.99',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
  },
];

const SwipeScreen = () => {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const navigation = useNavigation();

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const handleSwipeLeft = (id: number) => {
    console.log('Disliked item:', id);
    setItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  const handleSwipeRight = (id: number) => {
    console.log('Liked item:', id);
    // In a real app, you would save this to user's likes
    // and possibly navigate to try-on
    setItems(prevItems => prevItems.filter(item => item.id !== id));
    
    // Optional: Navigate to try-on after a short delay
    // setTimeout(() => {
    //   navigation.navigate('TryOn', { itemId: id });
    // }, 500);
  };

  const renderCards = () => {
    if (items.length === 0) {
      return (
        <View style={styles.noMoreCards}>
          <Text style={styles.noMoreCardsText}>No more items!</Text>
          <Text style={styles.noMoreCardsSubtext}>Check back later for new arrivals</Text>
        </View>
      );
    }

    return items.map((item, index) => {
      if (index === 0) {
        return (
          <SwipeCard
            key={item.id}
            item={item}
            onSwipeLeft={handleSwipeLeft}
            onSwipeRight={handleSwipeRight}
          />
        );
      }
      
      // Return hidden cards that will show when the top card is swiped
      return (
        <View 
          key={item.id} 
          style={[styles.hiddenCard, { zIndex: -index }]}
        >
          <View style={styles.cardPlaceholder} />
        </View>
      );
    }).reverse();
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Discover</Text>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4c669f" />
          <Text style={styles.loadingText}>Loading items...</Text>
        </View>
      ) : (
        <View style={styles.cardsContainer}>
          {renderCards()}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  card: {
    position: 'absolute',
    width: screenWidth - 40,
    height: screenHeight * 0.7,
    left: 20,
    top: 50,
    borderRadius: 20,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  nextCard: {
    transform: [{ scale: 0.95 }],
    opacity: 0.5,
  },
  image: {
    width: '100%',
    height: '70%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '30%',
    backgroundColor: 'white',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    padding: 20,
    justifyContent: 'flex-end',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 8,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actionButtons: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 30,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
})
