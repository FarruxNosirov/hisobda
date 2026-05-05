import { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { useAuth } from '../../../context/AuthContext';
import { addIncome } from '../../../database/transactionService';
import { Category, PendingExpense } from '../../../utils/categoryHelpers';

type ScreenState = 'category' | 'amount' | 'confirmation';

export function useAddIncomeScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [screenState, setScreenState] = useState<ScreenState>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [incomeAmount, setIncomeAmount] = useState<number>(0);
  const [incomeNote, setIncomeNote] = useState<string>('');
  const [pendingIncomes, setPendingIncomes] = useState<PendingExpense[]>([]);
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
    setIncomeAmount(amount);
    setIncomeNote(note || '');
    setScreenState('confirmation');
  };

  const handleSaveAll = () => {
    if (!user) {
      Alert.alert('Xato', 'Foydalanuvchi topilmadi.');
      return;
    }

    const allIncomes: PendingExpense[] = [
      ...pendingIncomes,
      ...(selectedCategory && incomeAmount > 0
        ? [{ category: selectedCategory, amount: incomeAmount, note: incomeNote, date: getCurrentDate() }]
        : []),
    ];

    if (allIncomes.length === 0) return;

    setSaving(true);
    try {
      for (const inc of allIncomes) {
        addIncome({
          userId: user.id,
          categoryId: inc.category.id,
          categoryName: inc.category.name,
          amount: inc.amount,
          note: inc.note,
        });
      }
      navigation.navigate('Home' as never);
      resetState();
    } catch (err: any) {
      console.warn('[Hisobda] Kirim saqlashda xato:', err);
      Alert.alert('Xato', err?.message || 'Kirim saqlashda xato.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAnother = () => {
    if (selectedCategory && incomeAmount > 0) {
      setPendingIncomes(prev => [
        ...prev,
        {
          category: selectedCategory,
          amount: incomeAmount,
          note: incomeNote,
          date: getCurrentDate(),
        },
      ]);
    }
    setSelectedCategory(null);
    setIncomeAmount(0);
    setIncomeNote('');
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
    setIncomeAmount(0);
    setIncomeNote('');
    setPendingIncomes([]);
  };

  return {
    screenState,
    selectedCategory,
    incomeAmount,
    incomeNote,
    pendingIncomes,
    saving,
    getCurrentDate,
    handleCategoryPress,
    handleAmountConfirm,
    handleSaveAll,
    handleAddAnother,
    handleClose,
  };
}
