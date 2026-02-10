import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import TransactionItem from './TransactionItem';

interface Transaction {
  id: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
}

interface TransactionListProps {
  transactions: Transaction[];
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions }) => {
  return (
    <ScrollView
      style={styles.transactionsContainer}
      contentContainerStyle={styles.transactionsContent}>
      <Text style={styles.sectionTitle}>Recent Transactions</Text>
      {transactions.map(transaction => (
        <TransactionItem key={transaction.id} transaction={transaction} />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  transactionsContainer: {
    flex: 1,
  },
  transactionsContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
});

export default TransactionList;
