import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../../context/AuthContext';
import { getTransactions } from '../../../database/transactionService';
import { getCategoryById, getCategoryIcon } from '../../../utils/categoryHelpers';
import { formatTransactionDate, isThisMonth } from '../../../utils/dateHelpers';
import { getTotalSavings, getSavingsThisMonth, autoTransferToSavings, getSavingsTransferStatus, TransferStatus } from '../../../database/savingsService';

export interface Transaction {
  id: string;
  type: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
  note: string;
  rawDate: string;
}

export function useHomeScreen() {
  const { user } = useAuth();
  const [totalBalance, setTotalBalance] = useState(0);
  const [thisMonthExpenses, setThisMonthExpenses] = useState(0);
  const [thisMonthIncome, setThisMonthIncome] = useState(0);
  const [totalSavings, setTotalSavingsState] = useState(0);
  const [transferStatus, setTransferStatus] = useState<TransferStatus>('none');
  const [transferBalance, setTransferBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const userName = user ? `${user.firstName}` : 'Foydalanuvchi';

  const loadData = useCallback(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      // Sandiq transfer logikasi: 10-sanada avtomatik, 8-9 da so'raydi
      autoTransferToSavings(user.id);
      const transfer = getSavingsTransferStatus(user.id);
      setTransferStatus(transfer.status);
      setTransferBalance(transfer.balance);

      const allTransactions = getTransactions(user.id, 50);

      const monthlyExpenses = allTransactions
        .filter(t => t.type === 'expense' && isThisMonth(new Date(t.createdAt)))
        .reduce((sum, t) => sum + t.amount, 0);

      const monthlyIncome = allTransactions
        .filter(t => t.type === 'income' && isThisMonth(new Date(t.createdAt)))
        .reduce((sum, t) => sum + t.amount, 0);

      const savingsThisMonth = getSavingsThisMonth(user.id);
      const netBalance = monthlyIncome - monthlyExpenses - savingsThisMonth;
      const savings = getTotalSavings(user.id);

      const thisMonthTransactions = allTransactions.filter(t => isThisMonth(new Date(t.createdAt)));

      const recentTransactions: Transaction[] = thisMonthTransactions
        .slice(0, 30)
        .map(t => {
          const category = getCategoryById(t.categoryId);
          return {
            id: String(t.id),
            type: t.type,
            category: t.categoryName,
            categoryIcon: category?.icon || getCategoryIcon(t.categoryId),
            name: t.categoryName,
            amount: t.amount,
            date: formatTransactionDate(new Date(t.createdAt)),
            note: t.note || '',
            rawDate: t.createdAt,
          };
        });

      setThisMonthExpenses(monthlyExpenses);
      setThisMonthIncome(monthlyIncome);
      setTotalBalance(netBalance);
      setTotalSavingsState(savings);
      setTransactions(recentTransactions);
    } catch (err) {
      console.warn('[Hisobda] Ma\'lumot yuklashda xato:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(loadData);

  return {
    userName,
    totalBalance,
    thisMonthExpenses,
    thisMonthIncome,
    totalSavings,
    transferStatus,
    transferBalance,
    transactions,
    loading,
    reload: loadData,
  };
}
