import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { CATEGORIES } from '../../lib/types';

interface CategoryIconProps {
  categoryId: string;
  size?: number;
  showBackground?: boolean;
}

export function CategoryIcon({ categoryId, size = 24, showBackground = false }: CategoryIconProps) {
  const category = CATEGORIES.find(c => c.id === categoryId);
  
  if (!category) {
    return (
      <MaterialCommunityIcons 
        name="help-circle" 
        size={size} 
        color="#94A3B8" 
      />
    );
  }

  if (showBackground) {
    return (
      <View style={[styles.container, { width: size + 16, height: size + 16, borderRadius: (size + 16) / 2 }]}>
        <MaterialCommunityIcons 
          name={category.icon as any} 
          size={size} 
          color={category.color} 
        />
      </View>
    );
  }

  return (
    <MaterialCommunityIcons 
      name={category.icon as any} 
      size={size} 
      color={category.color} 
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
