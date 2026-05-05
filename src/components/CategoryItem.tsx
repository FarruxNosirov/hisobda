import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { formatAmount } from '../utils/moneyHelpers';

interface ExpenseCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  amount: number;
  percentage: number;
  color: string;
}

interface CategoryItemProps {
  category: ExpenseCategory;
}

const CategoryItem: React.FC<CategoryItemProps> = ({ category }) => {
  const IconComponent = category.icon;
  return (
    <View style={styles.categoryItem}>
      <View style={styles.categoryItemLeft}>
        <View
          style={[
            styles.categoryIconCircle,
            { backgroundColor: `${category.color}20` },
          ]}>
          <IconComponent size={24} color={category.color} weight="fill" />
        </View>
        <View style={styles.categoryInfo}>
          <Text style={styles.categoryName}>{category.name}</Text>
          <Text style={styles.categoryPercentage}>
            {category.percentage}%
          </Text>
        </View>
      </View>
      <Text style={styles.categoryAmount}>
        UZS {formatAmount(category.amount)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  categoryItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  categoryPercentage: {
    fontSize: 14,
    color: '#999',
  },
  categoryAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default CategoryItem;
