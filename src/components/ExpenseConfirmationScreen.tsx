import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatAmount } from '../utils/moneyHelpers';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle } from 'phosphor-react-native';
import type { PendingExpense } from '../utils/categoryHelpers';

interface ExpenseConfirmationScreenProps {
  pendingExpenses: PendingExpense[];
  currentExpense: PendingExpense;
  onDone: () => void;
  onAddAnother: () => void;
  saving?: boolean;
  type?: 'expense' | 'income';
}

const ExpenseConfirmationScreen: React.FC<ExpenseConfirmationScreenProps> = ({
  pendingExpenses,
  currentExpense,
  onDone,
  onAddAnother,
  saving = false,
  type = 'expense',
}) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const allExpenses = [...pendingExpenses, currentExpense];
  const totalAmount = allExpenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
      <View style={styles.confirmationSection}>
        <View style={styles.checkmarkContainer}>
          <CheckCircle size={64} color="#2ECC71" weight="fill" />
        </View>
        <Text style={styles.successTitle}>{type === 'income' ? t('expense.income_added') : t('expense.expense_added')}</Text>
        <Text style={styles.successMessage}>
          {allExpenses.length === 1
            ? t('expense.single_added', { amount: formatAmount(currentExpense.amount), category: currentExpense.category.name })
            : t('expense.multiple_added', { count: allExpenses.length, total: formatAmount(totalAmount) })}
        </Text>
      </View>

      {allExpenses.map((exp, index) => {
        const IconComponent = exp.category.icon;
        return (
          <View key={index} style={styles.expenseCard}>
            <View style={styles.expenseCardHeader}>
              <View
                style={[
                  styles.expenseIconContainer,
                  { backgroundColor: `${exp.category.color}20` },
                ]}>
                <IconComponent size={32} color={exp.category.color} weight="fill" />
              </View>
              <View style={styles.expenseCardInfo}>
                <Text style={styles.expenseCategoryName}>{exp.category.name}</Text>
                {exp.note ? <Text style={styles.expenseNote}>{exp.note}</Text> : null}
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.expenseDetail}>
              <Text style={styles.expenseDetailLabel}>{t('expense.amount_label')}</Text>
              <Text style={styles.expenseDetailValue}>
                uzs {formatAmount(exp.amount)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.expenseDetail}>
              <Text style={styles.expenseDetailLabel}>{t('expense.date_label')}</Text>
              <Text style={styles.expenseDetailValue}>{exp.date}</Text>
            </View>
          </View>
        );
      })}

      {allExpenses.length > 1 && (
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>{t('expense.total_label')}</Text>
          <Text style={styles.totalValue}>
            uzs {formatAmount(totalAmount)}
          </Text>
        </View>
      )}

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.doneButton, saving && styles.doneButtonDisabled]}
          onPress={onDone}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.doneButtonText}>{t('expense.done')}</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.addAnotherButton, saving && styles.addAnotherButtonDisabled]}
          onPress={onAddAnother}
          disabled={saving}>
          <Text style={styles.addAnotherButtonText}>{t('expense.add_another')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 100,
  },
  confirmationSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  checkmarkContainer: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  successMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  expenseCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expenseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  expenseIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  expenseCardInfo: {
    flex: 1,
  },
  expenseCategoryName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  expenseNote: {
    fontSize: 14,
    color: '#999',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5E5',
    marginVertical: 16,
  },
  expenseDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expenseDetailLabel: {
    fontSize: 14,
    color: '#666',
  },
  expenseDetailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  actionsContainer: {
    gap: 12,
  },
  doneButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  doneButtonDisabled: {
    opacity: 0.6,
  },
  addAnotherButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  addAnotherButtonDisabled: {
    opacity: 0.6,
  },
  addAnotherButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
  },
});

export default ExpenseConfirmationScreen;
