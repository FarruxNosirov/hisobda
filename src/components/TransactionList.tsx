import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import TransactionItem from './TransactionItem';

interface Transaction {
  id: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
  type?: string;
  note?: string;
  rawDate?: string;
}

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionPress?: (transaction: Transaction) => void;
}

const TransactionList: React.FC<TransactionListProps> = ({ transactions, onTransactionPress }) => {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.transactionsContainer}
      contentContainerStyle={styles.transactionsContent}>
      <Text style={styles.sectionTitle}>{t('home.recent_transactions')}</Text>
      {transactions.length === 0 ? (
        <Text style={styles.emptyText}>{t('home.no_transactions')}</Text>
      ) : (
        transactions.map(transaction => (
          <TransactionItem key={transaction.id} transaction={transaction} onPress={onTransactionPress} />
        ))
      )}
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
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 32,
  },
});

export default TransactionList;
