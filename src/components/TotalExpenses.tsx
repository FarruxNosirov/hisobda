import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatAmount } from '../utils/moneyHelpers';

interface TotalExpensesProps {
  amount: number;
  label?: string;
}

const TotalExpenses: React.FC<TotalExpensesProps> = ({ amount, label }) => {
  const { t } = useTranslation();
  const displayLabel = label ?? t('statistics.total');
  return (
    <View style={styles.totalExpensesContainer}>
      <Text style={styles.totalExpensesLabel}>{displayLabel}</Text>
      <Text style={styles.totalExpensesAmount}>
        {formatAmount(amount)} UZS
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  totalExpensesContainer: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  totalExpensesLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  totalExpensesAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default TotalExpenses;
