import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ArrowCircleUp, ArrowCircleDown, PiggyBank } from 'phosphor-react-native';
import { formatAmount } from '../utils/moneyHelpers';

interface SummaryCardsProps {
  thisMonthExpenses: number;
  thisMonthIncome: number;
  totalSavings: number;
  onSavingsPress?: () => void;
}

const SummaryCards: React.FC<SummaryCardsProps> = ({
  thisMonthExpenses,
  thisMonthIncome,
  totalSavings,
  onSavingsPress,
}) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      {/* Row 1: Kirim + Chiqim */}
      <View style={styles.row}>
        {/* Kirim */}
        <View style={[styles.card, styles.incomeCard]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: '#D5F5E3' }]}>
              <ArrowCircleUp size={20} color="#2ECC71" weight="fill" />
            </View>
            <Text style={styles.cardTitle}>{t('home.monthly_income')}</Text>
          </View>
          <Text style={[styles.cardAmount, { color: '#2ECC71' }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatAmount(thisMonthIncome)}
          </Text>
          <Text style={styles.cardCurrency}>UZS</Text>
        </View>

        {/* Chiqim */}
        <View style={[styles.card, styles.expenseCard]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconWrap, { backgroundColor: '#FADBD8' }]}>
              <ArrowCircleDown size={20} color="#FF6B6B" weight="fill" />
            </View>
            <Text style={styles.cardTitle}>{t('home.monthly_expense')}</Text>
          </View>
          <Text style={[styles.cardAmount, { color: '#FF6B6B' }]} numberOfLines={1} adjustsFontSizeToFit>
            {formatAmount(thisMonthExpenses)}
          </Text>
          <Text style={styles.cardCurrency}>UZS</Text>
        </View>
      </View>

      {/* Row 2: Sandiq (full width) */}
      <TouchableOpacity activeOpacity={0.8} onPress={onSavingsPress} style={[styles.card, styles.savingsCard]}>
        <View style={styles.savingsInner}>
          <View style={styles.savingsLeft}>
            <View style={[styles.iconWrap, { backgroundColor: '#E9D8FD' }]}>
              <PiggyBank size={20} color="#8B5CF6" weight="fill" />
            </View>
            <Text style={styles.cardTitle}>{t('home.savings')}</Text>
          </View>
          <View style={styles.savingsRight}>
            <Text style={[styles.cardAmount, { color: '#8B5CF6' }]} numberOfLines={1} adjustsFontSizeToFit>
              {formatAmount(totalSavings)}
            </Text>
            <Text style={[styles.cardCurrency, { marginLeft: 0 }]}>UZS</Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginTop: -15,
    marginBottom: 16,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  incomeCard: {
    backgroundColor: '#F0FBF4',
  },
  expenseCard: {
    backgroundColor: '#FFF4F4',
  },
  savingsCard: {
    flex: 0,
    backgroundColor: '#F5F0FF',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
    flex: 1,
  },
  cardAmount: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  cardCurrency: {
    fontSize: 11,
    fontWeight: '600',
    color: '#999',
    marginTop: 2,
  },
  savingsInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  savingsRight: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    flexShrink: 1,
    minWidth: 0,
  },
});

export default SummaryCards;
