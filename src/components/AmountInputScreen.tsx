import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { X } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface AmountInputScreenProps {
  category: Category;
  onClose: () => void;
  onConfirm: (amount: number, note?: string) => void;
}

const AmountInputScreen: React.FC<AmountInputScreenProps> = ({
  category,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const IconComponent = category.icon;

  const handleConfirm = () => {
    // Formatlangan string'dan barcha vergullarni va bo'shliqlarni olib tashlash
    const cleanAmount = amount.replace(/[,\s]/g, '');
    const numAmount = parseFloat(cleanAmount);
    if (!isNaN(numAmount) && numAmount > 0) {
      onConfirm(numAmount, note.trim() || undefined);
    }
  };

  const formatAmount = (value: string) => {
    const numericValue = value.replace(/\D/g, '');
    if (numericValue === '') return '';
    return parseInt(numericValue, 10).toLocaleString('uz-UZ');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose}>
          <X size={24} color="#333" weight="regular" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('expense.add_amount')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.categoryInfo}>
          <View
            style={[
              styles.categoryIconContainer,
              { backgroundColor: `${category.color}20` },
            ]}>
            <IconComponent size={40} color={category.color} weight="fill" />
          </View>
          <Text style={styles.categoryName}>{category.name}</Text>
        </View>

        <View style={styles.amountContainer}>
          <Text style={styles.amountLabel}>{t('expense.amount')}</Text>
          <View style={styles.amountInputContainer}>
            <Text style={styles.currency}>uzs</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={text => setAmount(formatAmount(text))}
              placeholder="0"
              placeholderTextColor="#999"
              keyboardType="numeric"
              autoFocus
            />
          </View>
        </View>

        <View style={styles.noteContainer}>
          <Text style={styles.noteLabel}>{t('expense.note_optional')}</Text>
          <TextInput
            style={styles.noteInput}
            value={note}
            onChangeText={setNote}
            placeholder={t('expense.note_placeholder')}
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity
          style={[
            styles.confirmButton,
            { backgroundColor: category.color },
            !amount && styles.confirmButtonDisabled,
          ]}
          onPress={handleConfirm}
          disabled={!amount}>
          <Text style={styles.confirmButtonText}>{t('expense.continue')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  categoryInfo: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  categoryIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  amountContainer: {
    marginBottom: 30,
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#4A90E2',
    paddingBottom: 8,
  },
  currency: {
    fontSize: 20,
    color: '#666',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  noteContainer: {
    marginBottom: 40,
  },
  noteLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    minHeight: 80,
    textAlignVertical: 'top',
  },
  confirmButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 'auto',
  },
  confirmButtonDisabled: {
    backgroundColor: '#E5E5E5',
  },
  confirmButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default AmountInputScreen;
