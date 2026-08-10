import React from 'react';
import { Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useTranslation } from 'react-i18next';
import TransactionItem from './TransactionItem';
import type { DisplayTransaction as Transaction } from '../types/transaction';

interface TransactionListProps {
  transactions: Transaction[];
  onTransactionPress?: (transaction: Transaction) => void;
  /** Tortib yangilash — botda qo'shilgan yozuvlarni olib kelish uchun */
  refreshing?: boolean;
  onRefresh?: () => void;
}

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  onTransactionPress,
  refreshing,
  onRefresh,
}) => {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={styles.transactionsContainer}
      contentContainerStyle={styles.transactionsContent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor="#4A90E2"
            colors={['#4A90E2']}
          />
        ) : undefined
      }>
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
