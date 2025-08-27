import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface QuickSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  QuickSearches: string[];
  theme: string;
  isDarkMode: boolean;
}

const QuickSearch: React.FC<QuickSearchProps> = ({
  searchQuery,
  setSearchQuery,
  QuickSearches,
  theme,
  isDarkMode
}) => {
  const [pressedIndex, setPressedIndex] = useState<number | null>(null);

  // Theme-aware styles
  const getThemeStyles = () => ({
    titleText: isDarkMode ? 'text-gray-200' : 'text-gray-700',
    viewAllText: isDarkMode ? 'text-blue-400' : 'text-blue-500',
    viewAllIconColor: isDarkMode ? '#60A5FA' : '#3B82F6',
    chipBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    chipPressedBackground: isDarkMode ? 'bg-gray-700' : 'bg-gray-50',
    chipBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
    chipText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
    chipIconColor: isDarkMode ? '#9CA3AF' : '#6B7280',
    chipShadow: isDarkMode ? 'shadow-gray-900/10' : 'shadow-sm',
    selectedChipBackground: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
    selectedChipText: 'text-white',
    selectedChipIconColor: '#FFFFFF',
  });

  const themeStyles = getThemeStyles();

  const handleViewAll = () => {
    router.push('/screens/Product/All');
  };

  const handleQuickSearch = (search: string, index: number) => {
    setSearchQuery(search);
    // Optional: Add haptic feedback
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const isSelected = (search: string) => searchQuery.toLowerCase().includes(search.toLowerCase());

  return (
    <View className="my-4">
      <View className="flex-row items-center mb-3 justify-between">
        <View className="flex-row items-center">
          <Text 
            className={`${themeStyles.titleText} text-sm`}
            style={{ fontFamily: 'Montserrat-SemiBold' }}
          >
            Quick Searches
          </Text>
          <View className={`ml-2 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'} rounded-full px-2 py-0.5`}>
            <Text 
              className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'} text-xs`}
              style={{ fontFamily: 'Montserrat-Medium' }}
            >
              {QuickSearches.length}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          onPress={handleViewAll} 
          className="flex-row items-center"
          activeOpacity={0.7}
        >
          <Text 
            className={`${themeStyles.viewAllText} text-sm mr-1`}
            style={{ fontFamily: 'Montserrat-SemiBold' }}
          >
            View All
          </Text>
          <Feather name="chevron-right" size={16} color={themeStyles.viewAllIconColor} />
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingRight: 20 }}
      >
        <View className="flex-row gap-3">
          {QuickSearches.map((search: string, index: number) => {
            const selected = isSelected(search);
            const pressed = pressedIndex === index;
            
            return (
              <TouchableOpacity
                key={`quick-search-${index}`}
                className={`
                  ${selected 
                    ? themeStyles.selectedChipBackground 
                    : pressed 
                      ? themeStyles.chipPressedBackground 
                      : themeStyles.chipBackground
                  } 
                  rounded-full px-4 py-2.5 border 
                  ${selected ? 'border-transparent' : themeStyles.chipBorder} 
                  ${themeStyles.chipShadow} flex-row items-center active:scale-95
                  ${selected ? 'shadow-blue-500/20' : ''}
                `}
                onPress={() => handleQuickSearch(search, index)}
                onPressIn={() => setPressedIndex(index)}
                onPressOut={() => setPressedIndex(null)}
                activeOpacity={0.8}
              >
                <Feather 
                  name={selected ? "check-circle" : "zap"} 
                  size={12} 
                  color={selected ? themeStyles.selectedChipIconColor : themeStyles.chipIconColor} 
                  style={{ marginRight: 6 }} 
                />
                <Text 
                  className={`${selected ? themeStyles.selectedChipText : themeStyles.chipText} text-sm`}
                  style={{ fontFamily: 'Montserrat-Medium' }}
                >
                  {search}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default QuickSearch;
