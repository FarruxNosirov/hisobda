import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface CategoryCardProps {
  category: Category;
  onPress: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onPress }) => {
  const IconComponent = category.icon;
  return (
    <TouchableOpacity
      style={styles.categoryCard}
      activeOpacity={0.7}
      onPress={onPress}>
      <View
        style={[
          styles.categoryIconContainer,
          { backgroundColor: `${category.color}20` },
        ]}>
        <IconComponent size={32} color={category.color} weight="fill" />
      </View>
      <Text style={[styles.categoryName, { color: category.color }]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  categoryCard: {
    width: '30%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default CategoryCard;
