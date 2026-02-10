import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../../components/ScreenHeader';
import CategoryGrid from '../../../components/CategoryGrid';
import AmountInputScreen from '../../../components/AmountInputScreen';
import ExpenseConfirmationScreen from '../../../components/ExpenseConfirmationScreen';
import { CATEGORIES } from '../../../utils/categoryHelpers';
import { useAddExpenseScreen } from './useAddExpenseScreen';

const AddExpenseScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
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
  } = useAddExpenseScreen();

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {screenState === 'category' && (
          <>
            <ScreenHeader
              title="Add Expense"
              onClosePress={() => handleClose(screenState)}
              showBackButton={false}
            />
            <CategoryGrid
              categories={CATEGORIES}
              onCategoryPress={handleCategoryPress}
            />
          </>
        )}

        {screenState === 'amount' && selectedCategory && (
          <AmountInputScreen
            category={selectedCategory}
            onClose={() => handleClose(screenState)}
            onConfirm={handleAmountConfirm}
          />
        )}

        {screenState === 'confirmation' && selectedCategory && (
          <ExpenseConfirmationScreen
            pendingExpenses={pendingExpenses}
            currentExpense={{
              category: selectedCategory,
              amount: expenseAmount,
              note: expenseNote,
              date: getCurrentDate(),
            }}
            onDone={handleSaveAll}
            onAddAnother={handleAddAnother}
            saving={saving}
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
