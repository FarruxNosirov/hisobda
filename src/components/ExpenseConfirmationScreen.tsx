import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CheckCircle } from 'phosphor-react-native';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface ExpenseConfirmationScreenProps {
  category: Category;
  amount: number;
  note?: string;
  date: string;
  onDone: () => void;
  onAddAnother: () => void;
}

const ExpenseConfirmationScreen: React.FC<ExpenseConfirmationScreenProps> = ({
  category,
  amount,
  note,
  date,
  onDone,
  onAddAnother,
}) => {
  const insets = useSafeAreaInsets();
  const IconComponent = category.icon;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
      <View style={styles.confirmationSection}>
        <View style={styles.checkmarkContainer}>
          <CheckCircle size={64} color="#2ECC71" weight="fill" />
        </View>
        <Text style={styles.successTitle}>Expense Added!</Text>
        <Text style={styles.successMessage}>
          {amount.toLocaleString('uz-UZ')} UZS for {category.name} has been
          added.
        </Text>
      </View>

      <View style={styles.expenseCard}>
        <View style={styles.expenseCardHeader}>
          <View
            style={[
              styles.expenseIconContainer,
              { backgroundColor: `${category.color}20` },
            ]}>
            <IconComponent size={32} color={category.color} weight="fill" />
          </View>
          <View style={styles.expenseCardInfo}>
            <Text style={styles.expenseCategoryName}>{category.name}</Text>
            {note && <Text style={styles.expenseNote}>{note}</Text>}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.expenseDetail}>
          <Text style={styles.expenseDetailLabel}>Amount:</Text>
          <Text style={styles.expenseDetailValue}>
            uzs {amount.toLocaleString('uz-UZ')}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.expenseDetail}>
          <Text style={styles.expenseDetailLabel}>Date:</Text>
          <Text style={styles.expenseDetailValue}>{date}</Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.doneButton} onPress={onDone}>
          <Text style={styles.doneButtonText}>Done</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.addAnotherButton} onPress={onAddAnother}>
          <Text style={styles.addAnotherButtonText}>+ Add Another Expense</Text>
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
    marginBottom: 30,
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
  addAnotherButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4A90E2',
  },
  addAnotherButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4A90E2',
  },
});

export default ExpenseConfirmationScreen;
