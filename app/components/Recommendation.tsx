import { AntDesign, Feather, FontAwesome5, MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { formatPrice } from '../services/utils';
import { ProductRecommendation } from '../types/product';

interface RecommendationProps {
  item: ProductRecommendation;
  index: number;
  theme: string;
  isDarkMode: boolean;
}

const Recommendation: React.FC<RecommendationProps> = ({
  item,
  index,
  theme,
  isDarkMode
}) => {
  const [isPressed, setIsPressed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Theme-aware styles
  const getThemeStyles = () => ({
    cardBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    cardBorder: isDarkMode ? 'border-gray-700' : 'border-gray-100',
    cardShadow: isDarkMode ? 'shadow-gray-900/20' : 'shadow-sm',
    imageBackground: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    imageIconColor: isDarkMode ? '#9CA3AF' : '#6B7280',
    productNameText: isDarkMode ? 'text-white' : 'text-gray-900',
    brandText: isDarkMode ? 'text-gray-400' : 'text-gray-500',
    descriptionText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    priceText: isDarkMode ? 'text-blue-400' : 'text-blue-500',
    priceIconColor: isDarkMode ? '#60A5FA' : '#3B82F6',
    categoryBackground: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    categoryText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    categoryIconColor: isDarkMode ? '#9CA3AF' : '#6B7280',
    expandButtonText: isDarkMode ? 'text-blue-400' : 'text-blue-500',
    dividerColor: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
  });

  const themeStyles = getThemeStyles();

  // Enhanced match score styling
  const getMatchScoreStyle = (score: number) => {
    if (score >= 90) {
      return {
        bg: isDarkMode ? 'bg-emerald-900/30' : 'bg-emerald-50',
        text: isDarkMode ? 'text-emerald-400' : 'text-emerald-600',
        star: isDarkMode ? '#10DC78' : '#059669',
        border: isDarkMode ? 'border-emerald-800' : 'border-emerald-200'
      };
    }
    if (score >= 80) {
      return {
        bg: isDarkMode ? 'bg-green-900/30' : 'bg-green-50',
        text: isDarkMode ? 'text-green-400' : 'text-green-600',
        star: isDarkMode ? '#34D399' : '#10B981',
        border: isDarkMode ? 'border-green-800' : 'border-green-200'
      };
    }
    if (score >= 70) {
      return {
        bg: isDarkMode ? 'bg-yellow-900/30' : 'bg-yellow-50',
        text: isDarkMode ? 'text-yellow-400' : 'text-yellow-600',
        star: isDarkMode ? '#FBBF24' : '#D97706',
        border: isDarkMode ? 'border-yellow-800' : 'border-yellow-200'
      };
    }
    return {
      bg: isDarkMode ? 'bg-orange-900/30' : 'bg-orange-50',
      text: isDarkMode ? 'text-orange-400' : 'text-orange-600',
      star: isDarkMode ? '#FB923C' : '#EA580C',
      border: isDarkMode ? 'border-orange-800' : 'border-orange-200'
    };
  };

  const matchScore = Math.round(item.matchScore || 0);
  const matchStyle = getMatchScoreStyle(matchScore);

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <View>
      <TouchableOpacity
        key={`${item.brand}-${item.product_name}-${index}`}
        className={`${themeStyles.cardBackground} rounded-2xl p-4 ${themeStyles.cardShadow} border ${themeStyles.cardBorder} active:scale-98 ${
          isPressed ? 'scale-98' : 'scale-100'
        }`}
        activeOpacity={0.9}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        onPress={() => {
          console.log('Product pressed:', item.product_name);
        }}
      >
        <View className="flex-row">
          {/* Product Image */}
          <View className={`w-20 h-20 ${themeStyles.imageBackground} rounded-xl mr-4 items-center justify-center`}>
            <Feather name="package" size={28} color={themeStyles.imageIconColor} />
          </View>

          {/* Product Info */}
          <View className="flex-1">
            <View className="flex-row items-start justify-between mb-2">
              <View className="flex-1">
                <Text 
                  className={`${themeStyles.productNameText} text-base leading-5`}
                  style={{ fontFamily: 'Montserrat-SemiBold' }}
                  numberOfLines={2}
                >
                  {item.product_name}
                </Text>
                <Text 
                  className={`${themeStyles.brandText} text-sm mt-1`}
                  style={{ fontFamily: 'Montserrat-Regular' }}
                >
                  {item.brand}
                </Text>
              </View>
              <View className={`${matchStyle.bg} border ${matchStyle.border} rounded-full px-2 py-1 flex-row items-center ml-2`}>
                <AntDesign 
                  name="star" 
                  size={10} 
                  color={matchStyle.star} 
                  style={{ marginRight: 2 }} 
                />
                <Text 
                  className={`${matchStyle.text} text-xs`}
                  style={{ fontFamily: 'Montserrat-SemiBold' }}
                >
                  {matchScore}%
                </Text>
              </View>
            </View>

            <Text 
              className={`${themeStyles.descriptionText} text-sm mb-3 leading-4`}
              style={{ fontFamily: 'Montserrat-Regular' }}
              numberOfLines={isExpanded ? undefined : 2}
            >
              {item.description}
            </Text>

            {/* Expand/Collapse button for long descriptions */}
            {item.description && item.description.length > 100 && (
              <TouchableOpacity onPress={toggleExpanded} className="mb-3">
                <Text 
                  className={`${themeStyles.expandButtonText} text-xs`}
                  style={{ fontFamily: 'Montserrat-Medium' }}
                >
                  {isExpanded ? 'Show less' : 'Show more'}
                </Text>
              </TouchableOpacity>
            )}

            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <FontAwesome5 
                  name="rupee-sign" 
                  size={14} 
                  color={themeStyles.priceIconColor} 
                  style={{ marginRight: 4 }} 
                />
                <Text 
                  className={`${themeStyles.priceText} text-lg`}
                  style={{ fontFamily: 'Montserrat-Bold' }}
                >
                  {formatPrice(item.price)}
                </Text>
              </View>
              <View className={`${themeStyles.categoryBackground} rounded-lg px-3 py-1 flex-row items-center`}>
                <MaterialIcons 
                  name="category" 
                  size={12} 
                  color={themeStyles.categoryIconColor} 
                  style={{ marginRight: 4 }} 
                />
                <Text 
                  className={`${themeStyles.categoryText} text-xs`}
                  style={{ fontFamily: 'Montserrat-Medium' }}
                  numberOfLines={1}
                >
                  {item.category}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Optional: Show key features when expanded */}
        {isExpanded && item.keyFeatures && item.keyFeatures.length > 0 && (
          <>
            <View className={`h-px ${themeStyles.dividerColor} my-3`} />
            <View className="flex-row flex-wrap gap-2">
              {item.keyFeatures.slice(0, 3).map((feature, featureIndex) => (
                <View 
                  key={`feature-${featureIndex}`} 
                  className={`${isDarkMode ? 'bg-blue-900/20' : 'bg-blue-50'} rounded-lg px-2 py-1`}
                >
                  <Text 
                    className={`${isDarkMode ? 'text-blue-400' : 'text-blue-600'} text-xs`}
                    style={{ fontFamily: 'Montserrat-Medium' }}
                  >
                    {feature}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default Recommendation;
