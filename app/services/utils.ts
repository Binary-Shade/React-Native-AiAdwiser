// Price formatting
export const formatPrice = (price: number): string => {
    return `₹${price.toLocaleString('en-IN')}`;
};

// Category colors
export const getCategoryColor = (category: string): string => {
    const colors = {
      'personal care': '#FF6B6B',
      'healthtech and wellness': '#4ECDC4',
      'electronics': '#45B7D1',
      'home & kitchen': '#96CEB4',
      'fitness': '#FECA57',
      'default': '#A8A8A8'
    };
    return colors[category.toLowerCase() as keyof typeof colors] || colors.default;
  };

// Theme-aware styles
export const getThemeStyles = (isDarkMode: boolean) => ({
  safeAreaBackground: isDarkMode ? 'bg-gray-900' : 'bg-white',
  titleText: isDarkMode ? 'text-white' : 'text-gray-900',
  subtitleText: isDarkMode ? 'text-gray-400' : 'text-gray-500',
  highlightText: isDarkMode ? 'text-blue-400' : 'text-blue-500',
  searchBackground: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
  searchBorder: isDarkMode ? 'border-gray-700' : 'border-transparent',
  searchFocusBorder: isDarkMode ? 'border-blue-500' : 'border-blue-500',
  searchText: isDarkMode ? 'text-white' : 'text-gray-700',
  searchPlaceholder: isDarkMode ? '#9CA3AF' : '#9CA3AF',
  searchIconColor: isDarkMode ? '#9CA3AF' : '#9CA3AF',
  searchIconFocusColor: isDarkMode ? '#60A5FA' : '#3B82F6',
  categoryActiveBackground: isDarkMode ? 'bg-blue-600' : 'bg-gray-900',
  categoryInactiveBackground: isDarkMode ? 'bg-gray-800' : 'bg-gray-100',
  categoryActiveText: 'text-white',
  categoryInactiveText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
  sortActiveBackground: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
  sortActiveBorder: isDarkMode ? 'border-blue-600' : 'border-blue-500',
  sortInactiveBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
  sortInactiveBorder: isDarkMode ? 'border-gray-700' : 'border-gray-200',
  sortActiveText: 'text-white',
  sortInactiveText: isDarkMode ? 'text-gray-300' : 'text-gray-600',
  emptyStateBackground: isDarkMode ? 'bg-gray-800' : 'bg-gray-100',
  emptyStateIconColor: isDarkMode ? '#4B5563' : '#D1D5DB',
  emptyStateTitle: isDarkMode ? 'text-white' : 'text-gray-900',
  emptyStateDescription: isDarkMode ? 'text-gray-400' : 'text-gray-500',
  clearButtonBackground: isDarkMode ? 'bg-blue-600' : 'bg-gray-900',
  clearButtonText: 'text-white',
  footerText: isDarkMode ? 'text-gray-500' : 'text-gray-400',
});

// Theme-aware styles
export const getHomeStyles = (isDarkMode: boolean) => ({
    background: isDarkMode ? 'bg-gray-900' : 'bg-gray-50',
    cardBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    textPrimary: isDarkMode ? 'text-white' : 'text-gray-900',
    textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-500',
    textTertiary: isDarkMode ? 'text-gray-400' : 'text-gray-400',
    border: isDarkMode ? 'border-gray-700' : 'border-gray-100',
    errorBackground: isDarkMode ? 'bg-red-900/20' : 'bg-red-50',
    errorBorder: isDarkMode ? 'border-red-800' : 'border-red-200',
    errorText: isDarkMode ? 'text-red-400' : 'text-red-600',
    loadingBackground: isDarkMode ? 'bg-gray-800' : 'bg-white',
    emptyStateIcon: isDarkMode ? '#4B5563' : '#9CA3AF',
    toggleButton: isDarkMode ? 'bg-gray-800' : 'bg-white',
    toggleButtonShadow: isDarkMode ? 'shadow-gray-900/20' : 'shadow-sm',
  });
