export const darkColors = {
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  secondary: '#10B981',
  accent: '#F59E0B',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceLight: '#334155',
  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  error: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
  border: '#475569',
};

export const lightColors = {
  primary: '#6366F1',
  primaryDark: '#4F46E5',
  secondary: '#10B981',
  accent: '#F59E0B',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceLight: '#F1F5F9',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  error: '#EF4444',
  success: '#22C55E',
  warning: '#F59E0B',
  border: '#E2E8F0',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// For backwards compatibility - default to dark colors
// Components should use useColors() hook for proper theme switching
export const colors = darkColors;

export const getColors = (theme: 'dark' | 'light' = 'dark') => {
  return theme === 'dark' ? darkColors : lightColors;
};
