import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { ArrowCircleUp, ArrowCircleDown, X, CalendarBlank, ChatCircleText, Trash } from 'phosphor-react-native';
import { formatAmount } from '../utils/moneyHelpers';

interface Transaction {
  id: string;
  type?: string;
  name: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  amount: number;
  date: string;
  note?: string;
  rawDate?: string;
}

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  visible: boolean;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  visible,
  onClose,
  onDelete,
}) => {
  const { t } = useTranslation();
  if (!transaction) return null;

  const handleDelete = () => {
    Alert.alert(
      t('common.delete_title'),
      t('common.delete_confirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => onDelete?.(transaction.id),
        },
      ],
    );
  };

  const isIncome = transaction.type === 'income';
  const accentColor = isIncome ? '#2ECC71' : '#FF6B6B';
  const bgColor = isIncome ? '#F0FBF4' : '#FFF4F4';
  const iconBg = isIncome ? '#D5F5E3' : '#FADBD8';
  const IconComponent = transaction.categoryIcon;

  const fullDate = transaction.rawDate
    ? (() => {
        const d = new Date(transaction.rawDate);
        return d.toLocaleDateString('uz-UZ', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        }) + ', ' + d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
      })()
    : transaction.date;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.sheet}>
        {/* Handle bar */}
        <View style={styles.handle} />

        {/* Close button */}
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} activeOpacity={0.7}>
          <X size={20} color="#999" weight="bold" />
        </TouchableOpacity>

        {/* Icon + Category */}
        <View style={styles.iconRow}>
          <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
            <IconComponent size={36} color={accentColor} weight="fill" />
          </View>
          <Text style={styles.categoryText}>{transaction.category}</Text>
          <View style={[styles.typeBadge, { backgroundColor: bgColor }]}>
            {isIncome
              ? <ArrowCircleUp size={14} color={accentColor} weight="fill" />
              : <ArrowCircleDown size={14} color={accentColor} weight="fill" />}
            <Text style={[styles.typeText, { color: accentColor }]}>
              {isIncome ? t('statistics.income_tab') : t('statistics.expense_tab')}
            </Text>
          </View>
        </View>

        {/* Amount */}
        <View style={[styles.amountBox, { backgroundColor: bgColor }]}>
          <Text style={[styles.amountText, { color: accentColor }]}>
            {isIncome ? '+' : '-'}{formatAmount(transaction.amount)}
          </Text>
          <Text style={[styles.currency, { color: accentColor }]}>UZS</Text>
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Date row */}
        <View style={styles.infoRow}>
          <View style={styles.infoIconWrap}>
            <CalendarBlank size={18} color="#888" weight="regular" />
          </View>
          <View>
            <Text style={styles.infoLabel}>{t('expense.date')}</Text>
            <Text style={styles.infoValue}>{fullDate}</Text>
          </View>
        </View>

        {/* Note row */}
        {transaction.note ? (
          <View style={styles.infoRow}>
            <View style={styles.infoIconWrap}>
              <ChatCircleText size={18} color="#888" weight="regular" />
            </View>
            <View style={styles.infoTextWrap}>
              <Text style={styles.infoLabel}>{t('expense.note')}</Text>
              <Text style={styles.infoValue}>{transaction.note}</Text>
            </View>
          </View>
        ) : null}

        {/* Action buttons */}
        <View style={styles.actionRow}>
          {onDelete && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
              <Trash size={18} color="#E53935" weight="bold" />
              <Text style={styles.deleteBtnText}>{t('common.delete')}</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.doneBtn, { backgroundColor: accentColor, flex: onDelete ? 1 : undefined }]} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.doneBtnText}>{t('common.close')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: 20,
  },
  closeBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconRow: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  categoryText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 16,
    borderRadius: 16,
    marginBottom: 20,
  },
  amountText: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1,
  },
  currency: {
    fontSize: 18,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 14,
  },
  infoIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  infoTextWrap: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E53935',
    backgroundColor: '#FFF4F4',
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E53935',
  },
  doneBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  doneBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default TransactionDetailModal;
