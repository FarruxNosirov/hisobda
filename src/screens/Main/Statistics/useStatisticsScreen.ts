import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../../context/AuthContext';
import { getTransactionsByPeriod } from '../../../database/transactionService';
import { CATEGORIES, INCOME_CATEGORIES } from '../../../utils/categoryHelpers';

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  amount: number;
  percentage: number;
  color: string;
}

export type TabType = 'expense' | 'income';

export function useStatisticsScreen() {
  const { user } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<'Monthly' | 'Yearly'>('Monthly');
  const [selectedTab, setSelectedTab] = useState<TabType>('expense');
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
  const [incomeCategories, setIncomeCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const now = new Date();
      let startDate: Date;
      let endDate: Date;

      if (selectedPeriod === 'Monthly') {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      } else {
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear() + 1, 0, 1);
      }

      const allTransactions = getTransactionsByPeriod(
        user.id,
        startDate.toISOString(),
        endDate.toISOString(),
      );

      const expenses = allTransactions.filter(t => t.type === 'expense');
      const incomes = allTransactions.filter(t => t.type === 'income');

      // Chiqim statistikasi
      const expTotal = expenses.reduce((sum, t) => sum + t.amount, 0);
      const expCategoryTotals: Record<string, number> = {};
      expenses.forEach(t => {
        expCategoryTotals[t.categoryId] = (expCategoryTotals[t.categoryId] || 0) + t.amount;
      });
      const expStats: ExpenseCategory[] = CATEGORIES.map(cat => {
        const amount = expCategoryTotals[cat.id] || 0;
        const percentage = expTotal > 0 ? Math.round((amount / expTotal) * 100) : 0;
        return { id: cat.id, name: cat.name, icon: cat.icon, amount, percentage, color: cat.color };
      }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

      // Kirim statistikasi
      const incTotal = incomes.reduce((sum, t) => sum + t.amount, 0);
      const incCategoryTotals: Record<string, number> = {};
      incomes.forEach(t => {
        incCategoryTotals[t.categoryId] = (incCategoryTotals[t.categoryId] || 0) + t.amount;
      });
      const incStats: ExpenseCategory[] = INCOME_CATEGORIES.map(cat => {
        const amount = incCategoryTotals[cat.id] || 0;
        const percentage = incTotal > 0 ? Math.round((amount / incTotal) * 100) : 0;
        return { id: cat.id, name: cat.name, icon: cat.icon, amount, percentage, color: cat.color };
      }).filter(c => c.amount > 0).sort((a, b) => b.amount - a.amount);

      setTotalExpenses(expTotal);
      setTotalIncome(incTotal);
      setExpenseCategories(expStats);
      setIncomeCategories(incStats);
    } catch (error) {
      console.warn('[Hisobda] Statistika yuklashda xato:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod, user]);

  useFocusEffect(loadData);

  const categories = selectedTab === 'expense' ? expenseCategories : incomeCategories;
  const totalAmount = selectedTab === 'expense' ? totalExpenses : totalIncome;

  return {
    selectedPeriod,
    setSelectedPeriod,
    selectedTab,
    setSelectedTab,
    totalExpenses: totalAmount,
    categories,
    loading,
    reload: loadData,
  };
}
