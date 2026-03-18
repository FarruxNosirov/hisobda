import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';

export type AddTabType = 'expense' | 'income';

interface AddTabSwitcherProps {
  activeTab: AddTabType;
  onTabChange: (tab: AddTabType) => void;
}

const AddTabSwitcher: React.FC<AddTabSwitcherProps> = ({ activeTab, onTabChange }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.switcher}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expense' && styles.tabExpenseActive]}
          onPress={() => onTabChange('expense')}
          activeOpacity={0.8}>
          <Text style={[styles.tabText, activeTab === 'expense' && styles.tabTextActive]}>
            {t('expense.add_expense')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'income' && styles.tabIncomeActive]}
          onPress={() => onTabChange('income')}
          activeOpacity={0.8}>
          <Text style={[styles.tabText, activeTab === 'income' && styles.tabTextActive]}>
            {t('expense.add_income')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: '#F0F4F8',
    borderRadius: 14,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabExpenseActive: {
    backgroundColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabIncomeActive: {
    backgroundColor: '#2ECC71',
    shadowColor: '#2ECC71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});

export default AddTabSwitcher;
