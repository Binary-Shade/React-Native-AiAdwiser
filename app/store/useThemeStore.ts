import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Theme = 'light' | 'dark' | 'system';

interface ThemeStore {
  theme: Theme;
  isDarkMode: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initializeTheme: () => void;
}

const useThemeStore = create<ThemeStore>()(
  persist(
    (set, get) => ({
      theme: "system",
      isDarkMode: Appearance.getColorScheme() === 'dark',
      
      setTheme: (theme: Theme) => {
        const isDarkMode = theme === 'dark' || 
          (theme === 'system' && Appearance.getColorScheme() === 'dark');
        
        set({ theme, isDarkMode });
      },
      
      toggleTheme: () => {
        const currentTheme = get().theme;
        const newTheme: Theme = currentTheme === 'light' ? 'dark' : 'light';
        get().setTheme(newTheme);
      },
      
      initializeTheme: () => {
        const currentTheme = get().theme;
        get().setTheme(currentTheme); // Recalculate isDarkMode
      },
    }),
    {
      name: "theme-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useThemeStore;
