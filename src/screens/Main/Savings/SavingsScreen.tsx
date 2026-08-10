import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  StatusBar,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import { usePullRefresh } from '../../../hooks/usePullRefresh';
import { useTranslation } from 'react-i18next';
import { PiggyBank, ArrowLeft, CalendarBlank, ArrowDownLeft } from 'phosphor-react-native';
import { useAuth } from '../../../context/AuthContext';
import { getTotalSavings, getSavingsHistory, Savings } from '../../../database/savingsService';
import { formatAmount } from '../../../utils/moneyHelpers';

const SavingsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [total, setTotal] = useState(0);
  const [history, setHistory] = useState<Savings[]>([]);

  const topPad = Math.max(insets.top, Platform.OS === 'android' ? 24 : 0);

  const loadData = useCallback(() => {
    if (!user) return;
    setTotal(getTotalSavings(user.id));
    setHistory(getSavingsHistory(user.id));
  }, [user]);

  useFocusEffect(loadData);

  const { refreshing, onRefresh } = usePullRefresh(loadData);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('uz-UZ', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatMonth = (ym: string) => {
    const [year, month] = ym.split('-');
    const d = new Date(parseInt(year), parseInt(month) - 1, 1);
    return d.toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long' });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#8B5CF6" />
      <View style={[styles.container, { paddingTop: topPad }]}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} activeOpacity={0.7}>
            <ArrowLeft size={22} color="#FFFFFF" weight="bold" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('home.savings')}</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Total card */}
        <View style={styles.totalCard}>
          <View style={styles.totalIconWrap}>
            <PiggyBank size={32} color="#8B5CF6" weight="fill" />
          </View>
          <Text style={styles.totalLabel}>{t('savings.total')}</Text>
          <Text style={styles.totalAmount}>{formatAmount(total)}</Text>
          <Text style={styles.totalCurrency}>UZS</Text>
        </View>

        {/* History */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4A90E2"
              colors={['#4A90E2']}
            />
          }>
          <Text style={styles.sectionTitle}>{t('savings.history')}</Text>
          {history.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyText}>{t('savings.empty')}</Text>
            </View>
          ) : (
            history.map(item => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.historyIconWrap}>
                  <ArrowDownLeft size={20} color="#8B5CF6" weight="bold" />
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyNote}>
                    {item.note || formatMonth(item.fromMonth)}
                  </Text>
                  <View style={styles.historyMeta}>
                    <CalendarBlank size={12} color="#999" />
                    <Text style={styles.historyDate}>{formatDate(item.createdAt)}</Text>
                    <Text style={styles.historyMonth}>· {formatMonth(item.fromMonth)}</Text>
                  </View>
                </View>
                <View style={styles.historyAmountWrap}>
                  <Text style={styles.historyAmount}>
                    +{formatAmount(item.amount)}
                  </Text>
                  <Text style={styles.historyAmountCurrency}>UZS</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#8B5CF6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  totalCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 24,
  },
  totalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  totalLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 6,
  },
  totalAmount: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  totalCurrency: {
    fontSize: 18,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  scroll: {
    flex: 1,
    backgroundColor: '#F8F4FF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  emptyWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#999',
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  historyIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F5F0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyNote: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  historyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyDate: {
    fontSize: 12,
    color: '#999',
  },
  historyMonth: {
    fontSize: 12,
    color: '#AAA',
  },
  historyAmountWrap: {
    alignItems: 'flex-end',
  },
  historyAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: '#8B5CF6',
  },
  historyAmountCurrency: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
});

export default SavingsScreen;
