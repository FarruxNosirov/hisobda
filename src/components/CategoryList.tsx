import React from 'react';
import { View, StyleSheet } from 'react-native';
import CategoryItem from './CategoryItem';

interface ExpenseCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  amount: number;
  percentage: number;
  color: string;
}

interface CategoryListProps {
  categories: ExpenseCategory[];
}

const CategoryList: React.FC<CategoryListProps> = ({ categories }) => {
  return (
    <View style={styles.categoryList}>
      {categories.map(category => (
        <CategoryItem key={category.id} category={category} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  categoryList: {
    paddingHorizontal: 20,
  },
});

export default CategoryList;
