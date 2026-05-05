import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { formatAmount } from '../utils/moneyHelpers';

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

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: (transaction: Transaction) => void;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction, onPress }) => {
  const IconComponent = transaction.categoryIcon;
  const isIncome = transaction.type === 'income';
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => onPress?.(transaction)}>
    <View style={[styles.transactionCard, isIncome ? styles.incomeCard : styles.expenseCard]}>
      <View style={[styles.transactionIconContainer, isIncome ? styles.incomeIconBg : styles.expenseIconBg]}>
        <IconComponent size={24} color={isIncome ? '#2ECC71' : '#FF6B6B'} weight="fill" />
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionName}>{transaction.name}</Text>
        <Text style={styles.transactionDate}>{transaction.date}</Text>
      </View>
      <Text style={[styles.transactionAmount, isIncome ? styles.incomeAmount : styles.expenseAmount]}>
        {isIncome ? '+' : '-'}{formatAmount(transaction.amount)} uzs
      </Text>
    </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  transactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  incomeCard: {
    backgroundColor: '#F0FBF4',
  },
  expenseCard: {
    backgroundColor: '#FFF4F4',
  },
  transactionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  incomeIconBg: {
    backgroundColor: '#D5F5E3',
  },
  expenseIconBg: {
    backgroundColor: '#FADBD8',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 14,
    color: '#999',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF3B30',
  },
  incomeAmount: {
    color: '#2ECC71',
  },
  expenseAmount: {
    color: '#FF6B6B',
  },
});

export default TransactionItem;
