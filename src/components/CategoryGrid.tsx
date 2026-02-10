import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import CategoryCard from './CategoryCard';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface CategoryGridProps {
  categories: Category[];
  onCategoryPress: (category: Category) => void;
}

const CategoryGrid: React.FC<CategoryGridProps> = ({
  categories,
  onCategoryPress,
}) => {
  return (
    <ScrollView
      style={styles.content}
      contentContainerStyle={styles.categoryGrid}>
      {categories.map(category => (
        <CategoryCard
          key={category.id}
          category={category}
          onPress={() => onCategoryPress(category)}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 20,
    justifyContent: 'space-between',
  },
});

export default CategoryGrid;
