import data from '@/app/data/skus.json';
import useProduct from '@/app/hooks/useProduct';
import {
  AntDesign,
  Feather,
  FontAwesome5,
  Ionicons,
  MaterialIcons
} from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { categories, quickSearches } from '../app/data/data';
import { CategoryItem, IconType, Product, ProductRecommendation } from '../app/types/product';
import Categories from './components/Categories';
import QuickSearch from './components/QuickSearch';
import Recommendation from './components/Recommendation';
import SearchItem from './components/Search';
import { useDay } from './hooks/useDay';
import { getHomeStyles as getThemeStyles } from './services/utils';
import useThemeStore from './store/useThemeStore';

// Type assertion for the imported JSON data
const productData = data as Product[];

const Home: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const { recommendations, loading, error, getRecommendations } = useProduct();
  const timeOfDay = useDay();
  const { theme, toggleTheme, isDarkMode } = useThemeStore();
  
  console.log('Theme:', theme);
  console.log('Recommendations:', recommendations);
  console.log('Loading:', loading);
  console.log('Error:', error);

  const CategoriesList: CategoryItem[] = categories;
  const QuickSearches: string[] = quickSearches;

  const handleSearch = async (): Promise<void> => {
    if (!searchQuery.trim()) {
      return;
    }
    
    setIsLoading(true);
    try {
      await getRecommendations(searchQuery, productData);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsLoading(false);
      setSearchQuery('');
    }
  };

  const handleCategoryPress = (category: string): void => {
    setSelectedCategory(category);
    router.push(`/screens/Product/${category}`);
  };
  
  const renderCategoryIcon = (iconType: IconType, iconName: string, color: string): React.ReactNode => {
    const iconProps = { size: 24, color: color };
    
    switch (iconType) {
      case 'Feather':
        return <Feather name={iconName as any} {...iconProps} />;
      case 'Ionicons':
        return <Ionicons name={iconName as any} {...iconProps} />;
      case 'FontAwesome5':
        return <FontAwesome5 name={iconName as any} {...iconProps} />;
      case 'MaterialIcons':
        return <MaterialIcons name={iconName as any} {...iconProps} />;
      case 'AntDesign':
        return <AntDesign name={iconName as any} {...iconProps} />;
      default:
        return <Feather name="help-circle" {...iconProps} />;
    }
  };

  // Use actual recommendations or empty array for initial state
  const displayRecommendations: ProductRecommendation[] = recommendations.length > 0 ? recommendations : [];

  

  const themeStyles = getThemeStyles(isDarkMode);

  return (
    <SafeAreaView className={`flex-1 ${themeStyles.background}`}>
      <StatusBar 
        barStyle={isDarkMode ? "light-content" : "dark-content"} 
        backgroundColor={isDarkMode ? "#111827" : "white"} 
      />
      
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-4 pb-6">
          <View className="flex-row items-center justify-between mb-6">
            <View>
              <Text 
                className={`text-2xl ${themeStyles.textPrimary}`}
                style={{ fontFamily: 'Montserrat-Bold' }}
              >
                Good {timeOfDay} 👋
              </Text>
              <Text 
                className={`${themeStyles.textSecondary} mt-1`}
                style={{ fontFamily: 'Montserrat-Medium' }}
              >
                What are you looking for today?
              </Text>
            </View>
            
            {/* Theme Toggle Button */}
            <TouchableOpacity 
              className={`w-10 h-10 ${themeStyles.toggleButton} rounded-full items-center justify-center ${themeStyles.toggleButtonShadow}`}
              onPress={toggleTheme}
              activeOpacity={0.7}
            >
              {isDarkMode ? (
                <Ionicons name="moon" size={20} color="#F59E0B" />
              ) : (
                <Ionicons name="sunny" size={20} color="#F59E0B" />
              )}
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <SearchItem
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            isLoading={isLoading}
            loading={loading}
            handleSearch={handleSearch}
            theme={theme}
            isDarkMode={isDarkMode}
          />

          {/* Error Display */}
          {error && (
            <View className={`${themeStyles.errorBackground} border ${themeStyles.errorBorder} rounded-2xl p-4 mb-4`}>
              <Text 
                className={`${themeStyles.errorText} text-sm`}
                style={{ fontFamily: 'Montserrat-Medium' }}
              >
                {error}
              </Text>
            </View>
          )}

          {/* Quick Search Suggestions */}
          <QuickSearch
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            QuickSearches={QuickSearches}
            theme={theme}
            isDarkMode={isDarkMode}
          />

          {/* Categories */}
          <Categories
            Categories={CategoriesList}
            handleCategoryPress={handleCategoryPress}
            renderCategoryIcon={renderCategoryIcon}
            theme={theme}
            isDarkMode={isDarkMode}
          />
        </View>

        {/* Recommendations Section */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between my-4">
            <View className="flex-row items-center">
              <Text 
                className={`text-xl ${themeStyles.textPrimary}`}
                style={{ fontFamily: 'Montserrat-Bold' }}
              >
                AI Recommendations
              </Text>
              {displayRecommendations.length > 0 && (
                <View className={`${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-100'} rounded-full px-2 py-1 ml-2`}>
                  <Text 
                    className={`${isDarkMode ? 'text-blue-300' : 'text-blue-600'} text-xs`}
                    style={{ fontFamily: 'Montserrat-SemiBold' }}
                  >
                    {displayRecommendations.length} results
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Loading State */}
          {(loading || isLoading) && (
            <View className={`${themeStyles.loadingBackground} rounded-2xl p-4 shadow-sm border ${themeStyles.border} mb-4`}>
              <View className="flex-row items-center justify-center">
                <View className="mr-3">
                  <View className={`w-4 h-4 ${isDarkMode ? 'bg-blue-400' : 'bg-blue-500'} rounded-full animate-pulse`} />
                </View>
                <Text 
                  className={`${themeStyles.textSecondary} text-sm`}
                  style={{ fontFamily: 'Montserrat-Medium' }}
                >
                  Finding the best products for you...
                </Text>
              </View>
            </View>
          )}

          {/* Empty State */}
          {!loading && !isLoading && displayRecommendations.length === 0 && !error && (
            <View className={`${themeStyles.cardBackground} rounded-2xl p-8 shadow-sm border ${themeStyles.border} items-center`}>
              <Feather name="search" size={48} color={themeStyles.emptyStateIcon} />
              <Text 
                className={`${themeStyles.textSecondary} text-lg mt-4 text-center`}
                style={{ fontFamily: 'Montserrat-SemiBold' }}
              >
                No recommendations yet
              </Text>
              <Text 
                className={`${themeStyles.textTertiary} text-sm mt-2 text-center`}
                style={{ fontFamily: 'Montserrat-Regular' }}
              >
                Search for products to get AI-powered recommendations
              </Text>
            </View>
          )}

          {/* Recommendation Cards */}
          {displayRecommendations.length > 0 && (
            <View className="flex flex-col gap-3">
              {displayRecommendations.map((item: ProductRecommendation, index: number) => (
                <Recommendation 
                  key={`recommendation-${index}-${item.product_name}`} 
                  item={item} 
                  index={index} 
                  theme={theme}
                  isDarkMode={isDarkMode}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
