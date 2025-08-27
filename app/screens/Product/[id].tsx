import ProductCard from '@/app/components/ProductCard';
import data from '@/app/data/skus.json';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  FlatList,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getThemeStyles } from '../../services/utils';
import useThemeStore from '../../store/useThemeStore';
import { Product as ProductType } from '../../types/product';

// Type assertion for imported data
const products = data as ProductType[];

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 48) / 2;

const Product: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [sortBy, setSortBy] = useState<'price-low' | 'price-high' | 'name' | 'category'>('name');
  const [refreshing, setRefreshing] = useState(false);
  
  const params = useLocalSearchParams();
  const { theme, isDarkMode } = useThemeStore();
  
  // Get unique categories first
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(products.map(p => p.category)));
    return ['All', ...uniqueCategories];
  }, []);

  // Initialize selectedCategory with proper validation
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    const categoryParam = Array.isArray(params.id) ? params.id[0] : params.id;
    
    // Check if the parameter matches an existing category
    if (categoryParam && categories.includes(categoryParam)) {
      return categoryParam;
    }
    
    // Try to find a case-insensitive match
    const matchingCategory = categories.find(
      cat => cat.toLowerCase() === categoryParam?.toLowerCase()
    );
    
    return matchingCategory || 'All';
  });

  

  const themeStyles = getThemeStyles(isDarkMode);

  // Update category when params change
  useEffect(() => {
    const categoryParam = Array.isArray(params.id) ? params.id[0] : params.id;
    
    if (categoryParam) {
      // Check for exact match first
      if (categories.includes(categoryParam)) {
        setSelectedCategory(categoryParam);
      } else {
        // Try case-insensitive match
        const matchingCategory = categories.find(
          cat => cat.toLowerCase() === categoryParam.toLowerCase()
        );
        if (matchingCategory) {
          setSelectedCategory(matchingCategory);
        }
      }
    }
  }, [params.id, categories]);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products;

    if (searchQuery.trim()) {
      filtered = filtered.filter(product => 
        product.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    switch (sortBy) {
      case 'price-low':
        return filtered.sort((a, b) => a.price - b.price);
      case 'price-high':
        return filtered.sort((a, b) => b.price - a.price);
      case 'name':
        return filtered.sort((a, b) => a.product_name.localeCompare(b.product_name));
      case 'category':
        return filtered.sort((a, b) => a.category.localeCompare(b.category));
      default:
        return filtered;
    }
  }, [searchQuery, selectedCategory, sortBy]);

  const renderProduct = ({ item }: { item: ProductType }) => (
    <ProductCard 
      item={item} 
      ITEM_WIDTH={ITEM_WIDTH}
      theme={theme}
      isDarkMode={isDarkMode}
    />
  );

  const renderHeader = () => (
    <View className="px-2 pt-2 pb-6">
      {/* Title Section with Category Info */}
      <View className="mb-8">
        <Text 
          className={`text-3xl ${themeStyles.titleText} mb-2`}
          style={{ fontFamily: 'Montserrat-Bold' }}
        >
          Discover
        </Text>
        <Text 
          className={`${themeStyles.subtitleText} text-base`}
          style={{ fontFamily: 'Montserrat-Regular' }}
        >
          {filteredProducts.length} products available
          {selectedCategory !== 'All' && (
            <Text 
              className={themeStyles.highlightText}
              style={{ fontFamily: 'Montserrat-Medium' }}
            >
              {' '}in {selectedCategory}
            </Text>
          )}
        </Text>
      </View>

      {/* Search Bar */}
      <View className={`flex-row items-center ${themeStyles.searchBackground} rounded-2xl p-2 mb-6 border-2 ${
        isSearchFocused ? themeStyles.searchFocusBorder : themeStyles.searchBorder
      }`}>
        <Feather 
          name="search" 
          size={20} 
          color={isSearchFocused ? themeStyles.searchIconFocusColor : themeStyles.searchIconColor} 
        />
        <TextInput
          className={`flex-1 text-base ${themeStyles.searchText} ml-3`}
          style={{ fontFamily: 'Montserrat-Regular' }}
          placeholder="What are you looking for?"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholderTextColor={themeStyles.searchPlaceholder}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Feather name="x-circle" size={20} color={themeStyles.searchIconColor} />
          </TouchableOpacity>
        )}
      </View>

      {/* Categories */}
      <FlatList
        data={categories}
        renderItem={({ item }) => (
          <TouchableOpacity
            className={`px-6 py-3 rounded-2xl mr-3 ${
              selectedCategory === item 
                ? themeStyles.categoryActiveBackground
                : themeStyles.categoryInactiveBackground
            }`}
            onPress={() => setSelectedCategory(item)}
            activeOpacity={0.8}
          >
            <Text 
              className={`text-sm ${
                selectedCategory === item 
                  ? themeStyles.categoryActiveText 
                  : themeStyles.categoryInactiveText
              }`}
              style={{ fontFamily: 'Montserrat-Medium' }}
            >
              {item}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item, index) => `category-${index}`}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* Sort Options */}
      <FlatList
        data={[
          { key: 'name', label: 'A-Z', icon: 'type' },
          { key: 'price-low', label: '↗ Price', icon: 'trending-up' },
          { key: 'price-high', label: '↘ Price', icon: 'trending-down' },
          { key: 'category', label: 'Category', icon: 'grid' }
        ]}
        renderItem={({ item }) => (
          <TouchableOpacity
            className={`px-4 py-2 rounded-xl mr-2 border ${
              sortBy === item.key 
                ? `${themeStyles.sortActiveBackground} ${themeStyles.sortActiveBorder}`
                : `${themeStyles.sortInactiveBackground} ${themeStyles.sortInactiveBorder}`
            }`}
            onPress={() => setSortBy(item.key as typeof sortBy)}
            activeOpacity={0.8}
          >
            <Text 
              className={`text-sm ${
                sortBy === item.key 
                  ? themeStyles.sortActiveText 
                  : themeStyles.sortInactiveText
              }`}
              style={{ fontFamily: 'Montserrat-Medium' }}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item.key}
        horizontal
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  return (
    <SafeAreaView className={`flex-1 ${themeStyles.safeAreaBackground} px-2`}>
      <StatusBar 
        barStyle={isDarkMode ? "light-content" : "dark-content"} 
        backgroundColor={isDarkMode ? "#111827" : "white"} 
      />
      
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item, index) => `${item.brand}-${item.product_name}-${index}`}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={{ 
          paddingBottom: 100,
          flexGrow: 1
        }}
        refreshing={refreshing}
        onRefresh={onRefresh}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          console.log('Load more products...');
        }}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-20">
            <View className={`w-20 h-20 ${themeStyles.emptyStateBackground} rounded-3xl items-center justify-center mb-6`}>
              <Feather name="search" size={32} color={themeStyles.emptyStateIconColor} />
            </View>
            <Text 
              className={`${themeStyles.emptyStateTitle} text-xl mb-3`}
              style={{ fontFamily: 'Montserrat-SemiBold' }}
            >
              No products found
            </Text>
            <Text 
              className={`${themeStyles.emptyStateDescription} text-center text-base mb-8 px-8`}
              style={{ fontFamily: 'Montserrat-Regular' }}
            >
              We couldn&apos;t find any products matching your criteria
            </Text>
            <TouchableOpacity 
              className={`${themeStyles.clearButtonBackground} px-8 py-4 rounded-2xl`}
              onPress={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              activeOpacity={0.8}
            >
              <Text 
                className={themeStyles.clearButtonText}
                style={{ fontFamily: 'Montserrat-SemiBold' }}
              >
                Clear all filters
              </Text>
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={() => (
          <View className="py-8 items-center">
            <Text 
              className={`${themeStyles.footerText} text-sm`}
              style={{ fontFamily: 'Montserrat-Regular' }}
            >
              {filteredProducts.length > 0 ? "You've reached the end" : ''}
            </Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

export default Product;
