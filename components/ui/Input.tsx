import React from 'react';
import { View, TextInput, Text, StyleSheet, ViewStyle } from 'react-native';
import { useColors } from '../../lib/useTheme';
import { borderRadius, spacing } from '../../lib/theme';

interface InputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  style?: ViewStyle;
  multiline?: boolean;
  numberOfLines?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  editable?: boolean;
  onFocus?: () => void;
}

export const Input: React.FC<InputProps> = ({
  value,
  onChangeText,
  placeholder,
  label,
  error,
  keyboardType = 'default',
  style,
  multiline = false,
  numberOfLines = 1,
  autoCapitalize = 'sentences',
  editable = true,
  onFocus,
}) => {
  const colors = useColors();
  
  const styles = StyleSheet.create({
    container: {
      marginBottom: spacing.md,
    },
    label: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '500',
      marginBottom: spacing.xs,
    },
    input: {
      backgroundColor: colors.surfaceLight,
      borderRadius: borderRadius.md,
      padding: spacing.md,
      color: colors.textPrimary,
      fontSize: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputError: {
      borderColor: colors.error,
    },
    error: {
      color: colors.error,
      fontSize: 12,
      marginTop: spacing.xs,
    },
  });

  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error && styles.inputError, multiline && { height: 'auto', textAlignVertical: 'top', minHeight: 80 }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={numberOfLines}
        autoCapitalize={autoCapitalize}
        editable={editable}
        onFocus={onFocus}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};
