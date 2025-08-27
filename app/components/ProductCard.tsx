import { Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatPrice, getCategoryColor } from '../services/utils';
import { Product as ProductType } from '../types/product';

interface ProductCardProps {
  item: ProductType;
  ITEM_WIDTH: number;
  theme: string;
  isDarkMode: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({
  item,
  ITEM_WIDTH,
  theme,
  isDarkMode
}) => {
  const [isPressed, setIsPressed] = useState(false);

  // Theme-aware styles
  const getThemeStyles = () => ({
    cardBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    cardShadow: isDarkMode ? 'shadow-gray-900/20' : 'shadow-sm',
    cardBorder: isDarkMode ? 'border-gray-700' : 'border-transparent',
    productNameText: isDarkMode ? 'text-white' : 'text-gray-900',
    priceText: isDarkMode ? 'text-white' : 'text-gray-900',
  });

  const themeStyles = getThemeStyles();

  // Enhanced category color function for dark mode
  const getEnhancedCategoryColor = (category: string, opacity: string = '') => {
    const baseColor = getCategoryColor(category);
    
    if (isDarkMode) {
      // Use lighter, more vibrant colors in dark mode
      const darkModeColors: { [key: string]: string } = {
        'personal care': '#FF8A80',
        'healthtech and wellness': '#64FFDA',
        'electronics': '#82B1FF',
        'home & kitchen': '#B9F6CA',
        'fitness': '#FFD740',
        'default': '#BDBDBD'
      };
      
      const darkColor = darkModeColors[category.toLowerCase()] || darkModeColors.default;
      return darkColor + opacity;
    }
    
    return baseColor + opacity;
  };

  // Get background colors for different theme modes
  const getImageBackgroundColor = () => {
    const color = getEnhancedCategoryColor(item.category);
    return isDarkMode ? color + '20' : color + '10';
  };

  const getIconBackgroundColor = () => {
    const color = getEnhancedCategoryColor(item.category);
    return isDarkMode ? color + '30' : color + '20';
  };

  const getCategoryTagBackgroundColor = () => {
    const color = getEnhancedCategoryColor(item.category);
    return isDarkMode ? color + '25' : color + '15';
  };

  const handlePress = () => {
    // Handle product card press - navigate to product detail
    console.log('Product card pressed:', item.product_name);
  };

  return (
    <View>
      <TouchableOpacity 
        className={`${themeStyles.cardBackground} rounded-3xl mx-2 mb-6 ${themeStyles.cardShadow} border ${themeStyles.cardBorder} active:scale-95 ${
          isPressed ? 'scale-95' : 'scale-100'
        }`}
        style={{ width: ITEM_WIDTH }}
        activeOpacity={0.9}
        onPress={handlePress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
      >
        {/* Product Image */}
        <View className="relative">
          <View 
            className="w-full h-40 rounded-t-3xl items-center justify-center"
            style={{ backgroundColor: getImageBackgroundColor() }}
          >
            <View 
              className="w-16 h-16 rounded-2xl items-center justify-center"
              style={{ backgroundColor: getIconBackgroundColor() }}
            >
              <Feather 
                name="package" 
                size={28} 
                color={getEnhancedCategoryColor(item.category)} 
              />
            </View>
          </View>
        </View>

        {/* Product Details */}
        <View className="p-4">
          {/* Brand */}
          <Text 
            className="text-xs mb-1 uppercase tracking-wide"
            style={{ 
              color: getEnhancedCategoryColor(item.category), 
              fontFamily: 'Montserrat-SemiBold' 
            }}
            numberOfLines={1}
          >
            {item.brand}
          </Text>

          {/* Product Name */}
          <Text 
            className={`${themeStyles.productNameText} text-sm leading-5 mb-2`}
            numberOfLines={1}
            style={{ fontFamily: 'Montserrat-Regular' }}
          >
            {item.product_name}
          </Text>

          {/* Price */}
          <Text 
            className={`${themeStyles.priceText} text-md mb-3`}
            style={{ fontFamily: 'Montserrat-SemiBold' }}
          >
            {formatPrice(item.price)}
          </Text>

          {/* Category Tag */}
          <View className="flex-row items-center justify-between">
            <View 
              className="px-3 py-1 rounded-full flex-1 mr-2"
              style={{ backgroundColor: getCategoryTagBackgroundColor() }}
            >
              <Text 
                className="text-xs text-center"
                style={{ 
                  color: getEnhancedCategoryColor(item.category), 
                  fontFamily: 'Montserrat-Medium' 
                }}
                numberOfLines={1}
              >
                {item.category}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default ProductCard;
