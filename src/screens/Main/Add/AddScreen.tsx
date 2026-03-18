import React, { useState } from 'react';
import { AddTabType } from '../../../components/AddTabSwitcher';
import AddExpenseScreen from '../AddExpense/AddExpenseScreen';
import AddIncomeScreen from '../AddIncome/AddIncomeScreen';

const AddScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AddTabType>('expense');

  if (activeTab === 'expense') {
    return (
      <AddExpenseScreen
        key="expense"
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    );
  }

  return (
    <AddIncomeScreen
      key="income"
      activeTab={activeTab}
      onTabChange={setActiveTab}
    />
  );
};

export default AddScreen;
