import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColors } from '../../lib/useTheme';
import { borderRadius, spacing } from '../../lib/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: string; // Deprecated: use iconName instead
  iconName?: string; // Material Design icon name
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  icon,
  iconName,
}) => {
  const colors = useColors();
  
  const styles = StyleSheet.create({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: borderRadius.md,
      flexDirection: 'row',
    },
    primary: {
      backgroundColor: colors.primary,
    },
    secondary: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.primary,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    danger: {
      backgroundColor: colors.error,
    },
    smallButton: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm,
    },
    mediumButton: {
      paddingVertical: spacing.sm + 4,
      paddingHorizontal: spacing.md,
    },
    largeButton: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
    },
    text: {
      fontWeight: '600',
    },
    icon: {
      marginRight: spacing.xs,
    },
    primaryText: {
      color: '#fff',
    },
    secondaryText: {
      color: colors.primary,
    },
    ghostText: {
      color: colors.primary,
    },
    dangerText: {
      color: '#fff',
    },
    smallText: {
      fontSize: 12,
    },
    mediumText: {
      fontSize: 14,
    },
    largeText: {
      fontSize: 16,
    },
    disabled: {
      opacity: 0.5,
    },
  });

  const buttonStyles: ViewStyle[] = [styles.base, styles[variant], styles[`${size}Button`]];
  const textStyles: TextStyle[] = [styles.text, styles[`${variant}Text`], styles[`${size}Text`]];

  if (disabled || loading) {
    buttonStyles.push(styles.disabled);
  }

  return (
    <TouchableOpacity
      style={[buttonStyles, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.primary} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {iconName && (
            <MaterialCommunityIcons 
              name={iconName as any}
              size={18}
              color={variant === 'primary' ? '#fff' : variant === 'danger' ? '#fff' : colors.primary}
              style={styles.icon}
            />
          )}
          {icon && !iconName && <Text style={[textStyles, styles.icon]}>{icon}</Text>}
          <Text style={textStyles}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};
