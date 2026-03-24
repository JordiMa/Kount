import React, { createContext, useContext } from 'react';
import { useStore } from './store';
import { darkColors, lightColors } from './theme';

interface ThemeContextType {
  theme: 'dark' | 'light';
  colors: typeof darkColors;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const theme = useStore(state => state.settings.theme);
  const colors = theme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemedColors = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Fallback if ThemeProvider is not used
    return {
      theme: 'dark' as const,
      colors: darkColors,
    };
  }
  return context;
};
