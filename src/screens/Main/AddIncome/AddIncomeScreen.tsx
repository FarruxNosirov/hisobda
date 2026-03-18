import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../../components/ScreenHeader';
import CategoryGrid from '../../../components/CategoryGrid';
import AmountInputScreen from '../../../components/AmountInputScreen';
import ExpenseConfirmationScreen from '../../../components/ExpenseConfirmationScreen';
import AddTabSwitcher, { AddTabType } from '../../../components/AddTabSwitcher';
import { INCOME_CATEGORIES } from '../../../utils/categoryHelpers';
import { useAddIncomeScreen } from './useAddIncomeScreen';

interface AddIncomeScreenProps {
  activeTab?: AddTabType;
  onTabChange?: (tab: AddTabType) => void;
}

const AddIncomeScreen: React.FC<AddIncomeScreenProps> = ({ activeTab, onTabChange }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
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
  } = useAddIncomeScreen();

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {screenState === 'category' && (
          <>
            <ScreenHeader
              title={t('expense.add_income')}
              onClosePress={() => handleClose(screenState)}
              showBackButton={false}
            />
            {onTabChange && activeTab && (
              <AddTabSwitcher activeTab={activeTab} onTabChange={onTabChange} />
            )}
            <CategoryGrid
              categories={INCOME_CATEGORIES}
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
            type="income"
            pendingExpenses={pendingIncomes}
            currentExpense={{
              category: selectedCategory,
              amount: incomeAmount,
              note: incomeNote,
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

export default AddIncomeScreen;
