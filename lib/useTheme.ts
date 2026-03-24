import { useStore } from './store';
import { lightColors, darkColors } from './theme';

export const useTheme = () => {
  const theme = useStore(state => state.settings.theme);
  const isDark = theme === 'dark';
  
  return {
    isDark,
    colors: isDark ? darkColors : lightColors,
  };
};

export const useColors = () => {
  const theme = useStore(state => state.settings.theme);
  return theme === 'dark' ? darkColors : lightColors;
};
