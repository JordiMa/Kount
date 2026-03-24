import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CATEGORIES } from '../../lib/types';
import { useColors } from '../../lib/useTheme';
import { spacing, borderRadius } from '../../lib/theme';

interface CategoryPickerProps {
  value: string;
  onChange: (category: string) => void;
  label?: string;
}

export const CategoryPicker: React.FC<CategoryPickerProps> = ({ value, onChange, label }) => {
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
    scrollView: {
      flexGrow: 0,
    },
    row: {
      flexDirection: 'row',
      gap: spacing.sm,
      paddingVertical: spacing.xs,
    },
    categoryItem: {
      alignItems: 'center',
      padding: spacing.sm,
      borderRadius: borderRadius.md,
      backgroundColor: colors.surfaceLight,
      borderWidth: 2,
      borderColor: 'transparent',
      minWidth: 70,
    },
    categoryItemSelected: {
      backgroundColor: colors.primary + '20',
    },
    icon: {
      marginBottom: spacing.xs,
    },
    categoryName: {
      color: colors.textSecondary,
      fontSize: 10,
      textAlign: 'center',
    },
    categoryNameSelected: {
      color: colors.primary,
      fontWeight: '600',
    },
  });

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scrollView}>
        <View style={styles.row}>
          {CATEGORIES.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryItem,
                value === category.id && styles.categoryItemSelected,
                { borderColor: category.color }
              ]}
              onPress={() => onChange(category.id)}
             >
              <View style={styles.icon}>
                <MaterialCommunityIcons 
                  name={category.icon as any} 
                  size={28} 
                  color={category.color} 
                />
              </View>
              <Text style={[styles.categoryName, value === category.id && styles.categoryNameSelected]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
