import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { CategoryItem, IconType } from '../types/product';

interface CategoriesProps {
  Categories: CategoryItem[];
  handleCategoryPress: (route: string) => void;
  renderCategoryIcon: (iconType: IconType, iconName: string, color: string) => React.ReactNode;
  theme: string;
  isDarkMode: boolean;
}

const Categories: React.FC<CategoriesProps> = ({
  Categories,
  handleCategoryPress,
  renderCategoryIcon,
  theme,
  isDarkMode
}) => {
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);

  // Theme-aware styles
  const getThemeStyles = () => ({
    titleText: isDarkMode ? 'text-gray-200' : 'text-gray-700',
    categoryText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    categoryPressedText: isDarkMode ? 'text-white' : 'text-gray-800',
    countBg: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
    countText: isDarkMode ? 'text-gray-400' : 'text-gray-500',
  });

  const themeStyles = getThemeStyles();

  // Enhanced color scheme with better contrast
  const getCategoryColors = (index: number, isPressed: boolean = false) => {
    const lightColors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899', '#EF4444', '#06B6D4', '#84CC16'];
    const darkColors = ['#60A5FA', '#34D399', '#A78BFA', '#FBBF24', '#F472B6', '#F87171', '#22D3EE', '#A3E635'];
    
    const colors = isDarkMode ? darkColors : lightColors;
    const color = colors[index % colors.length];
    
    // Brighten color when pressed
    return isPressed ? color : color;
  };

  // Category background colors with pressed state
  const getCategoryBgColor = (index: number, isPressed: boolean = false) => {
    if (isDarkMode) {
      const darkBgColors = [
        'bg-blue-900/30', 'bg-emerald-900/30', 'bg-violet-900/30', 
        'bg-amber-900/30', 'bg-pink-900/30', 'bg-red-900/30', 
        'bg-cyan-900/30', 'bg-lime-900/30'
      ];
      const pressedBgColors = [
        'bg-blue-800/50', 'bg-emerald-800/50', 'bg-violet-800/50', 
        'bg-amber-800/50', 'bg-pink-800/50', 'bg-red-800/50', 
        'bg-cyan-800/50', 'bg-lime-800/50'
      ];
      return isPressed 
        ? pressedBgColors[index % pressedBgColors.length]
        : darkBgColors[index % darkBgColors.length];
    } else {
      const lightBgColors = [
        'bg-blue-100', 'bg-emerald-100', 'bg-violet-100', 
        'bg-amber-100', 'bg-pink-100', 'bg-red-100', 
        'bg-cyan-100', 'bg-lime-100'
      ];
      const pressedBgColors = [
        'bg-blue-200', 'bg-emerald-200', 'bg-violet-200', 
        'bg-amber-200', 'bg-pink-200', 'bg-red-200', 
        'bg-cyan-200', 'bg-lime-200'
      ];
      return isPressed 
        ? pressedBgColors[index % pressedBgColors.length]
        : lightBgColors[index % lightBgColors.length];
    }
  };

  const handleCategoryPressIn = (index: number) => {
    setPressedIndex(index);
  };

  const handleCategoryPressOut = () => {
    setPressedIndex(null);
  };

  const handlePress = (category: CategoryItem, index: number) => {
    handleCategoryPress(category.route);
    // Optional: Add haptic feedback
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <View className="my-4">
      <View className="flex-row items-center mb-3 justify-between">
        <View className="flex-row items-center">
          <Text 
            className={`${themeStyles.titleText} text-sm`}
            style={{ fontFamily: 'Montserrat-SemiBold' }}
          >
            Browse Categories
          </Text>
          <View className={`ml-2 ${themeStyles.countBg} rounded-full px-2 py-0.5`}>
            <Text 
              className={`${themeStyles.countText} text-xs`}
              style={{ fontFamily: 'Montserrat-Medium' }}
            >
              {Categories.length}
            </Text>
          </View>
        </View>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
        decelerationRate="fast"
        snapToInterval={80}
        snapToAlignment="start"
      >
        <View className="flex-row gap-4">
          {Categories.map((category: CategoryItem, index: number) => {
            const isPressed = pressedIndex === index;
            
            return (
              <TouchableOpacity
                key={`category-${index}-${category.name}`}
                className="items-center active:scale-95"
                onPress={() => handlePress(category, index)}
                onPressIn={() => handleCategoryPressIn(index)}
                onPressOut={handleCategoryPressOut}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={`Browse ${category.name} category`}
              >
                <View 
                  className={`
                    w-16 h-16 rounded-2xl items-center justify-center mb-2 
                    ${getCategoryBgColor(index, isPressed)} 
                    border ${isDarkMode ? 'border-gray-700' : 'border-gray-50'}
                    ${isDarkMode ? 'shadow-gray-900/20' : 'shadow-sm'}
                    ${isPressed ? 'shadow-lg' : ''}
                  `}
                >
                  {renderCategoryIcon(
                    category.iconType, 
                    category.icon, 
                    getCategoryColors(index, isPressed)
                  )}
                </View>
                <Text 
                  className={`
                    ${isPressed ? themeStyles.categoryPressedText : themeStyles.categoryText} 
                    text-xs text-center max-w-[64px]
                  `}
                  style={{ fontFamily: 'Montserrat-Medium' }}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default Categories;
