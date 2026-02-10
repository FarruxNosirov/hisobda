import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  ShoppingCart,
  Bus,
  ForkKnife,
  House,
  Folder,
  Package,
} from 'phosphor-react-native';
import ScreenHeader from '../../components/ScreenHeader';
import CategoryGrid from '../../components/CategoryGrid';
import AmountInputScreen from '../../components/AmountInputScreen';
import ExpenseConfirmationScreen from '../../components/ExpenseConfirmationScreen';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

type ScreenState = 'category' | 'amount' | 'confirmation';

const AddExpenseScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [screenState, setScreenState] = useState<ScreenState>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [expenseAmount, setExpenseAmount] = useState<number>(0);
  const [expenseNote, setExpenseNote] = useState<string>('');

  const categories: Category[] = [
    { id: '1', name: 'Produktlar', icon: ShoppingCart, color: '#4A90E2' },
    { id: '2', name: 'Transport', icon: Bus, color: '#FF6B6B' },
    { id: '3', name: 'Avqat', icon: ForkKnife, color: '#FFA500' },
    { id: '4', name: 'Kommunal', icon: House, color: '#9B59B6' },
    { id: '5', name: 'Ijara', icon: Folder, color: '#2ECC71' },
    { id: '6', name: 'Boshqa', icon: Package, color: '#95A5A6' },
  ];

  const handleCategoryPress = (category: Category) => {
    setSelectedCategory(category);
    setScreenState('amount');
  };

  const handleAmountConfirm = (amount: number, note?: string) => {
    setExpenseAmount(amount);
    setExpenseNote(note || '');
    setScreenState('confirmation');
  };

  const handleSaveExpense = () => {
    // Bu yerda expense-ni saqlash funksiyasi bo'ladi
    // Masalan: AsyncStorage, Context API, yoki Redux orqali
    console.log('Expense saved:', {
      category: selectedCategory,
      amount: expenseAmount,
      note: expenseNote,
      date: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    });

    // Home screen-ga qaytish
    navigation.navigate('Home' as never);
    resetState();
  };

  const handleAddAnother = () => {
    resetState();
  };

  const handleClose = () => {
    if (screenState === 'amount') {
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
  };

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {screenState === 'category' && (
          <>
            <ScreenHeader
              title="Add Expense"
              onClosePress={handleClose}
              showBackButton={false}
              showCloseButton={true}
            />
            <CategoryGrid
              categories={categories}
              onCategoryPress={handleCategoryPress}
            />
          </>
        )}

        {screenState === 'amount' && selectedCategory && (
          <AmountInputScreen
            category={selectedCategory}
            onClose={handleClose}
            onConfirm={handleAmountConfirm}
          />
        )}

        {screenState === 'confirmation' && selectedCategory && (
          <ExpenseConfirmationScreen
            category={selectedCategory}
            amount={expenseAmount}
            note={expenseNote}
            date={getCurrentDate()}
            onDone={handleSaveExpense}
            onAddAnother={handleAddAnother}
          />
        )}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default AddExpenseScreen;
