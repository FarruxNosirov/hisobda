import React from 'react';
import { View, StyleSheet } from 'react-native';
import SummaryCard from './SummaryCard';

interface SummaryCardsProps {
  thisMonthExpenses: number;
  todayExpenses: number;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({
  thisMonthExpenses,
  todayExpenses,
}) => {
  return (
    <View style={styles.summaryCardsContainer}>
      <SummaryCard
        title="This Month's Expenses"
        amount={`UZS ${thisMonthExpenses.toLocaleString('uz-UZ')}`}
        color="#4A90E2"
        backgroundColor="#E8F4FD"
      />
      <SummaryCard
        title="Today's Expenses"
        amount={`UZS ${todayExpenses.toLocaleString('uz-UZ')}`}
        color="#FF6B6B"
        backgroundColor="#FFF4F4"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCardsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: -15,
    gap: 15,
    marginBottom: 20,
  },
});

export default SummaryCards;
