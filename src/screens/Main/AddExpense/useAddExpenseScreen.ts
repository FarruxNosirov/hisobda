import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { addTransaction } from '../../../database/transactionService';
import { Category, PendingExpense } from '../../../utils/categoryHelpers';

type ScreenState = 'category' | 'amount' | 'confirmation';

export function useAddExpenseScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [screenState, setScreenState] = useState<ScreenState>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [expenseAmount, setExpenseAmount] = useState<number>(0);
  const [expenseNote, setExpenseNote] = useState<string>('');
  const [pendingExpenses, setPendingExpenses] = useState<PendingExpense[]>([]);
  const [saving, setSaving] = useState(false);

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleCategoryPress = (category: Category) => {
    setSelectedCategory(category);
    setScreenState('amount');
  };

  const handleAmountConfirm = (amount: number, note?: string) => {
    setExpenseAmount(amount);
    setExpenseNote(note || '');
    setScreenState('confirmation');
  };

  const handleSaveAll = () => {
    if (!user) {
      Alert.alert('Xato', 'Foydalanuvchi topilmadi.');
      return;
    }

    const allExpenses: PendingExpense[] = [
      ...pendingExpenses,
      ...(selectedCategory && expenseAmount > 0
        ? [{ category: selectedCategory, amount: expenseAmount, note: expenseNote, date: getCurrentDate() }]
        : []),
    ];

    if (allExpenses.length === 0) return;

    setSaving(true);
    try {
      for (const exp of allExpenses) {
        addTransaction({
          userId: user.id,
          categoryId: exp.category.id,
          categoryName: exp.category.name,
          amount: exp.amount,
          note: exp.note,
        });
      }
      navigation.navigate('Home' as never);
      resetState();
    } catch (err: any) {
      console.warn('[Hisobda] Xarajat saqlashda xato:', err);
      Alert.alert('Xato', err?.message || 'Xarajat saqlashda xato.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAnother = () => {
    if (selectedCategory && expenseAmount > 0) {
      setPendingExpenses(prev => [
        ...prev,
        {
          category: selectedCategory,
          amount: expenseAmount,
          note: expenseNote,
          date: getCurrentDate(),
        },
      ]);
    }
    setSelectedCategory(null);
    setExpenseAmount(0);
    setExpenseNote('');
    setScreenState('category');
  };

  const handleClose = (currentScreenState: ScreenState) => {
    if (currentScreenState === 'amount') {
      setScreenState('category');
      setSelectedCategory(null);
    } else {
      navigation.goBack();
    }
  };

  const resetState = () => {
    setScreenState('category');
    setSelectedCategory(null);
    setExpenseAmount(0);
    setExpenseNote('');
    setPendingExpenses([]);
  };

  return {
    screenState,
    selectedCategory,
    expenseAmount,
    expenseNote,
    pendingExpenses,
    saving,
    getCurrentDate,
    handleCategoryPress,
    handleAmountConfirm,
    handleSaveAll,
    handleAddAnother,
    handleClose,
  };
}
