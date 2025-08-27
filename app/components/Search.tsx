import { AntDesign, Feather } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';

interface SearchItemProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  loading: boolean;
  handleSearch: () => void;
  theme: string;
  isDarkMode: boolean;
}

const SearchItem: React.FC<SearchItemProps> = ({
  searchQuery,
  setSearchQuery,
  isLoading,
  loading,
  handleSearch,
  theme,
  isDarkMode
}) => {
  const [isFocused, setIsFocused] = useState(false);

  // Theme-aware styles
  const getThemeStyles = () => ({
    inputBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    inputBorder: isFocused 
      ? (isDarkMode ? 'border-blue-500' : 'border-blue-500')
      : (isDarkMode ? 'border-gray-700' : 'border-gray-100'),
    inputText: isDarkMode ? 'text-white' : 'text-gray-700',
    inputPlaceholder: isDarkMode ? '#6B7280' : '#9CA3AF',
    searchIconColor: isFocused 
      ? '#3B82F6' 
      : (isDarkMode ? '#9CA3AF' : '#6B7280'),
    buttonBackground: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
    buttonShadow: isDarkMode ? 'shadow-blue-600/20' : 'shadow-lg',
    buttonText: 'text-white',
    clearButtonColor: isDarkMode ? '#9CA3AF' : '#6B7280',
  });

  const themeStyles = getThemeStyles();

  const handleClearSearch = () => {
    setSearchQuery('');
  };

  return (
    <View>
      <View className="relative mb-6">
        {/* Search Input */}
        <View className={`flex-row items-center ${themeStyles.inputBackground} rounded-2xl px-4 py-3 ${themeStyles.buttonShadow} border-2 ${themeStyles.inputBorder} transition-colors duration-200`}>
          <Feather 
            name="search" 
            size={20} 
            color={themeStyles.searchIconColor} 
            style={{ marginRight: 12 }}
          />
          
          <TextInput
            className={`flex-1 text-base ${themeStyles.inputText}`}
            placeholder="Describe what you need..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            style={{ fontFamily: 'Montserrat-Regular' }}
            placeholderTextColor={themeStyles.inputPlaceholder}
            returnKeyType="search"
            onSubmitEditing={handleSearch}
          />

          {/* Clear Button */}
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={handleClearSearch} className="ml-2">
              <Feather name="x-circle" size={20} color={themeStyles.clearButtonColor} />
            </TouchableOpacity>
          )}
        </View>
                    

        {/* Search Button */}
        <TouchableOpacity 
          className={`${themeStyles.buttonBackground} rounded-2xl py-4 mt-4 ${themeStyles.buttonShadow} active:scale-98 flex-row items-center justify-center ${
            (isLoading || loading) ? 'opacity-70' : 'opacity-100'
          } ${searchQuery.trim() === '' ? 'opacity-50' : ''}`}
          activeOpacity={0.9}
          onPress={handleSearch}
          disabled={isLoading || loading || searchQuery.trim() === ''}
        >
          {/* Loading Indicator */}
          {(isLoading || loading) && (
            <View className="mr-3">
              <View className="flex-row gap-1">
                <View className="w-2 h-2 bg-white/60 rounded-full animate-pulse" />
                <View className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }} />
                <View className="w-2 h-2 bg-white/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
              </View>
            </View>
          )}
          
          <Text 
            className={`${themeStyles.buttonText} text-center text-lg tracking-wide ${
              !(isLoading || loading) ? 'mr-2' : ''
            }`}
            style={{ fontFamily: 'Montserrat-SemiBold' }}
          >
            {isLoading || loading ? 'Finding Products...' : 'Get AI Recommendations'}
          </Text>
          
          {!(isLoading || loading) && (
            <AntDesign name="arrowright" size={20} color="white" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SearchItem;
