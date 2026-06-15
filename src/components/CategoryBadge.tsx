import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Category } from '../types';
import { getCategoryLabel } from '../utils/calculations';

const categoryColors: Record<Category, string> = {
  entertainment: '#E50914',
  music: '#1DB954',
  news: '#DC001A',
  productivity: '#D83B01',
  health: '#10B981',
  finance: '#F59E0B',
  cloud: '#4285F4',
  education: '#58CC02',
  gaming: '#107C10',
  other: '#888888',
};

interface Props {
  category: Category;
  size?: 'sm' | 'md';
}

export default function CategoryBadge({ category, size = 'sm' }: Props): React.JSX.Element {
  const color = categoryColors[category] ?? '#888888';
  const label = getCategoryLabel(category);

  const styles = StyleSheet.create({
    badge: {
      backgroundColor: color + '22',
      paddingHorizontal: size === 'md' ? 10 : 6,
      paddingVertical: size === 'md' ? 4 : 2,
      borderRadius: 999,
    },
    text: {
      fontSize: size === 'md' ? 12 : 10,
      fontWeight: '600',
      color: color,
    },
  });

  return (
    <View
      style={styles.badge}
      accessibilityRole="text"
      accessibilityLabel={`カテゴリ: ${label}`}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
}
