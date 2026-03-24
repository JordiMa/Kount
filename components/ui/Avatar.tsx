import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getInitials } from '../../lib/utils';

interface AvatarProps {
  name: string;
  color: string;
  size?: 'small' | 'medium' | 'large';
}

export const Avatar: React.FC<AvatarProps> = ({ name, color, size = 'medium' }) => {
  const sizeValue = size === 'small' ? 32 : size === 'large' ? 56 : 40;
  const fontSize = size === 'small' ? 12 : size === 'large' ? 20 : 14;

  return (
    <View style={[styles.avatar, { width: sizeValue, height: sizeValue, backgroundColor: color }]}>
      <Text style={[styles.initials, { fontSize }]}>{getInitials(name)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: '600',
  },
});
