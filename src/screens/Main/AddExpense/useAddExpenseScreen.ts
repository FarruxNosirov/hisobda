import { useState } from 'react';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { Alert } from 'react-native';
import { Category, PendingExpense } from '../../../utils/categoryHelpers';

type ScreenState = 'category' | 'amount' | 'confirmation';

export function useAddExpenseScreen() {
  const navigation = useNavigation();
  const [screenState, setScreenState] = useState<ScreenState>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [expenseAmount, setExpenseAmount] = useState<number>(0);
  const [expenseNote, setExpenseNote] = useState<string>('');
  const [pendingExpenses, setPendingExpenses] = useState<PendingExpense[]>([]);
  const [saving, setSaving] = useState(false);

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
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

  const handleSaveAll = async () => {
    const user = auth().currentUser;
    if (!user) {
      Alert.alert('Xato', 'Foydalanuvchi topilmadi. Iltimos, qayta kirib koʻring.');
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
      const now = new Date();
      const batch = firestore().batch();

      for (const exp of allExpenses) {
        const docRef = firestore()
          .collection('users')
          .doc(user.uid)
          .collection('expenses')
          .doc();
        batch.set(docRef, {
          categoryId: exp.category.id,
          categoryName: exp.category.name,
          amount: exp.amount,
          note: exp.note.trim() || '',
          date: firestore.Timestamp.fromDate(now),
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
      }

      await batch.commit();
      console.log('[Hisobda] Xarajatlar Firestore\'ga saqlandi:', allExpenses.length);
      navigation.navigate('Home' as never);
      resetState();
    } catch (err: any) {
      console.warn('[Hisobda] Xarajat saqlashda xato:', err);
      Alert.alert(
        'Xato',
        err?.message || 'Xarajat saqlashda xato. Iltimos, qayta urinib koʻring.'
      );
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
