import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, SafeAreaView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const HomeScreen = () => {
  const [loading, setLoading] = useState(true);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    // Simulate API fetch
    setTimeout(() => {
      setFeaturedItems([
        {
          id: 1,
          name: 'Summer Collection',
          image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
        },
        {
          id: 2,
          name: 'Casual Wear',
          image: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
        },
        {
          id: 3,
          name: 'Sport Essentials',
          image: 'https://images.unsplash.com/photo-1576185850227-1f72b7f8d483?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80',
        },
      ]);

      setCategories([
        { id: 1, name: 'Tops', icon: '👕' },
        { id: 2, name: 'Bottoms', icon: '👖' },
        { id: 3, name: 'Dresses', icon: '👗' },
        { id: 4, name: 'Outerwear', icon: '🧥' },
        { id: 5, name: 'Accessories', icon: '👜' },
        { id: 6, name: 'Shoes', icon: '👟' },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  const navigateToSwipe = () => {
    navigation.navigate('Swipe');
  };

  const navigateToCatalog = (categoryId) => {
    navigation.navigate('Catalog', { categoryId });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>FitFlip</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
            <Text style={styles.notificationIcon}>🔔</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.heroSection}>
          <TouchableOpacity style={styles.heroButton} onPress={navigateToSwipe}>
            <Text style={styles.heroButtonText}>Start Swiping</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Featured Collections</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredContainer}>
          {featuredItems.map((item) => (
            <TouchableOpacity 
              key={item.id} 
              style={styles.featuredItem}
              onPress={() => navigation.navigate('Catalog')}
            >
              <Image source={{ uri: item.image }} style={styles.featuredImage} />
              <Text style={styles.featuredName}>{item.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionTitle}>Categories</Text>
        <View style={styles.categoriesContainer}>
          {categories.map((category) => (
            <TouchableOpacity 
              key={category.id} 
              style={styles.categoryItem}
              onPress={() => navigateToCatalog(category.id)}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryName}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.tryOnPromo}>
          <Text style={styles.tryOnPromoTitle}>Virtual Try-On</Text>
          <Text style={styles.tryOnPromoText}>See how clothes look on you before buying!</Text>
          <TouchableOpacity 
            style={styles.tryOnButton}
            onPress={() => navigation.navigate('TryOn')}
          >
            <Text style={styles.tryOnButtonText}>Try Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  notificationIcon: {
    fontSize: 24,
  },
  heroSection: {
    height: 200,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  heroButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  heroButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginBottom: 10,
  },
  featuredContainer: {
    paddingLeft: 16,
    marginBottom: 20,
  },
  featuredItem: {
    marginRight: 16,
    width: 150,
  },
  featuredImage: {
    width: 150,
    height: 200,
    borderRadius: 8,
  },
  featuredName: {
    marginTop: 8,
    fontWeight: '500',
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    marginBottom: 20,
  },
  categoryItem: {
    width: '33%',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  categoryName: {
    fontWeight: '500',
  },
  tryOnPromo: {
    backgroundColor: '#f0f0f0',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  tryOnPromoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tryOnPromoText: {
    textAlign: 'center',
    marginBottom: 12,
  },
  tryOnButton: {
    backgroundColor: '#3498db',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  tryOnButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default HomeScreen;