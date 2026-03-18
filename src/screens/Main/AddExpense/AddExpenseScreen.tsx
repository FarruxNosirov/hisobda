import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../../components/ScreenHeader';
import CategoryGrid from '../../../components/CategoryGrid';
import AmountInputScreen from '../../../components/AmountInputScreen';
import ExpenseConfirmationScreen from '../../../components/ExpenseConfirmationScreen';
import AddTabSwitcher, { AddTabType } from '../../../components/AddTabSwitcher';
import { CATEGORIES } from '../../../utils/categoryHelpers';
import { useAddExpenseScreen } from './useAddExpenseScreen';

interface AddExpenseScreenProps {
  activeTab?: AddTabType;
  onTabChange?: (tab: AddTabType) => void;
}

const AddExpenseScreen: React.FC<AddExpenseScreenProps> = ({ activeTab, onTabChange }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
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
              title={t('expense.add_expense')}
              onClosePress={() => handleClose(screenState)}
              showBackButton={false}
            />
            {onTabChange && activeTab && (
              <AddTabSwitcher activeTab={activeTab} onTabChange={onTabChange} />
            )}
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
