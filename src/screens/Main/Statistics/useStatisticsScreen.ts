import { useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { CATEGORIES } from '../../../utils/categoryHelpers';

export interface ExpenseCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  amount: number;
  percentage: number;
  color: string;
}

interface FirestoreExpense {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  date: any;
}

export function useStatisticsScreen() {
  const [selectedPeriod, setSelectedPeriod] = useState<'Monthly' | 'Yearly'>('Monthly');
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth().currentUser;
    if (!user) {
      setLoading(false);
      return;
    }

    const loadStatistics = async () => {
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

        const snapshot = await firestore()
          .collection('users')
          .doc(user.uid)
          .collection('expenses')
          .where('date', '>=', firestore.Timestamp.fromDate(startDate))
          .where('date', '<', firestore.Timestamp.fromDate(endDate))
          .get();

        const expenses: FirestoreExpense[] = [];
        snapshot.forEach(doc => {
          expenses.push({
            id: doc.id,
            ...doc.data(),
          } as FirestoreExpense);
        });

        const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

        const categoryTotals: Record<string, number> = {};
        expenses.forEach(expense => {
          const categoryId = expense.categoryId || '6';
          categoryTotals[categoryId] = (categoryTotals[categoryId] || 0) + (expense.amount || 0);
        });

        const categoriesWithStats: ExpenseCategory[] = CATEGORIES.map(cat => {
          const amount = categoryTotals[cat.id] || 0;
          const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;
          return {
            id: cat.id,
            name: cat.name,
            icon: cat.icon,
            amount,
            percentage,
            color: cat.color,
          };
        })
          .filter(cat => cat.amount > 0)
          .sort((a, b) => b.amount - a.amount);

        setTotalExpenses(total);
        setCategories(categoriesWithStats);
      } catch (error) {
        console.warn('[Hisobda] Statistika yuklashda xato:', error);
      } finally {
        setLoading(false);
      }
    };

    loadStatistics();
  }, [selectedPeriod]);

  return {
    selectedPeriod,
    setSelectedPeriod,
    totalExpenses,
    categories,
    loading,
  };
}
