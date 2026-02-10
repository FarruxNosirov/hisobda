import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface SummaryCardProps {
  title: string;
  amount: string;
  color: string;
  backgroundColor: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  amount,
  color,
  backgroundColor,
}) => {
  return (
    <View style={[styles.summaryCard, { backgroundColor }]}>
      <Text style={styles.summaryCardTitle}>{title}</Text>
      <Text style={[styles.summaryCardAmount, { color }]}>{amount}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    flex: 1,
    padding: 16,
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
  summaryCardTitle: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  summaryCardAmount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default SummaryCard;
