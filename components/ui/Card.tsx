import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useColors } from '../../lib/useTheme';
import { borderRadius, spacing } from '../../lib/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined';
}

export const Card: React.FC<CardProps> = ({ children, style, variant = 'default' }) => {
  const colors = useColors();
  
  const styles = StyleSheet.create({
    card: {
      borderRadius: borderRadius.lg,
      padding: spacing.md,
      overflow: 'hidden',
    },
    default: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    elevated: {
      backgroundColor: colors.surface,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    outlined: {
      backgroundColor: 'transparent',
      borderWidth: 2,
      borderColor: colors.primary,
    },
  });

  const variantStyle = variant === 'elevated' ? styles.elevated : variant === 'outlined' ? styles.outlined : styles.default;

  return <View style={[styles.card, variantStyle, style]}>{children}</View>;
};
