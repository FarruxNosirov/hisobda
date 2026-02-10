import { useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { getCategoryIcon, getCategoryById } from '../../../utils/categoryHelpers';
import { formatTransactionDate, isToday, isThisMonth } from '../../../utils/dateHelpers';

export interface Transaction {
  id: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
}

interface FirestoreExpense {
  id: string;
  categoryId: string;
  categoryName: string;
  amount: number;
  note?: string;
  date: any;
  createdAt?: any;
}

export function useHomeScreen() {
  const [userName, setUserName] = useState('User');
  const [totalBalance, setTotalBalance] = useState(0);
  const [thisMonthExpenses, setThisMonthExpenses] = useState(0);
  const [todayExpenses, setTodayExpenses] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth().currentUser;
    if (!user) return;

    firestore()
      .collection('users')
      .doc(user.uid)
      .get()
      .then(doc => {
        const data = doc.data();
        if (data) {
          setUserName(data.firstName || 'User');
        }
      })
      .catch(err => console.warn('[Hisobda] Profil olishda xato:', err));

    const unsubscribe = firestore()
      .collection('users')
      .doc(user.uid)
      .collection('expenses')
      .orderBy('createdAt', 'desc')
      .limit(20)
      .onSnapshot(
        snapshot => {
          const expenses: FirestoreExpense[] = [];
          snapshot.forEach(doc => {
            expenses.push({
              id: doc.id,
              ...doc.data(),
            } as FirestoreExpense);
          });

          const today = expenses
            .filter(exp => {
              if (!exp.date) return false;
              const date = exp.date.toDate();
              return isToday(date);
            })
            .reduce((sum, exp) => sum + (exp.amount || 0), 0);

          const monthly = expenses
            .filter(exp => {
              if (!exp.date) return false;
              const date = exp.date.toDate();
              return isThisMonth(date);
            })
            .reduce((sum, exp) => sum + (exp.amount || 0), 0);

          const total = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);

          const groupedTransactions = new Map<string, {
            categoryId: string;
            categoryName: string;
            amount: number;
            date: Date;
            latestCreatedAt: any;
          }>();

          expenses.forEach(exp => {
            const categoryId = exp.categoryId || '6';
            const date = exp.date?.toDate() || new Date();
            const dateKey = date.toDateString();
            const key = `${categoryId}_${dateKey}`;

            if (groupedTransactions.has(key)) {
              const existing = groupedTransactions.get(key)!;
              existing.amount += exp.amount || 0;
              if (exp.createdAt && (!existing.latestCreatedAt || exp.createdAt > existing.latestCreatedAt)) {
                existing.latestCreatedAt = exp.createdAt;
              }
            } else {
              groupedTransactions.set(key, {
                categoryId,
                categoryName: exp.categoryName || getCategoryById(categoryId)?.name || 'Boshqa',
                amount: exp.amount || 0,
                date,
                latestCreatedAt: exp.createdAt,
              });
            }
          });

          const recentTransactions: Transaction[] = Array.from(groupedTransactions.values())
            .sort((a, b) => {
              if (a.latestCreatedAt && b.latestCreatedAt) {
                return b.latestCreatedAt.toMillis() - a.latestCreatedAt.toMillis();
              }
              return b.date.getTime() - a.date.getTime();
            })
            .slice(0, 10)
            .map(group => {
              const category = getCategoryById(group.categoryId);
              return {
                id: `${group.categoryId}_${group.date.toDateString()}`,
                category: group.categoryName,
                categoryIcon: category?.icon || getCategoryIcon(group.categoryId),
                name: group.categoryName,
                amount: group.amount,
                date: formatTransactionDate(group.date),
              };
            });

          setTodayExpenses(today);
          setThisMonthExpenses(monthly);
          setTotalBalance(total);
          setTransactions(recentTransactions);
          setLoading(false);
        },
        error => {
          console.warn('[Hisobda] Xarajatlar olishda xato:', error);
          setLoading(false);
        }
      );

    return () => unsubscribe();
  }, []);

  return {
    userName,
    totalBalance,
    thisMonthExpenses,
    todayExpenses,
    transactions,
    loading,
  };
}
