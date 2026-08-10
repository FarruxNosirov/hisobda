import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet, ScrollView, StatusBar, ActivityIndicator, Text, TouchableOpacity, Platform, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TotalExpenses from '../../../components/TotalExpenses';
import PieChartPlaceholder from '../../../components/PieChartPlaceholder';
import CategoryList from '../../../components/CategoryList';
import { useStatisticsScreen } from './useStatisticsScreen';
import { usePullRefresh } from '../../../hooks/usePullRefresh';

const StatisticsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const {
    selectedPeriod,
    setSelectedPeriod,
    selectedTab,
    setSelectedTab,
    totalExpenses,
    categories,
    loading,
    reload,
  } = useStatisticsScreen();

  const { refreshing, onRefresh } = usePullRefresh(reload);

  const topPad = Math.max(insets.top, Platform.OS === 'android' ? 24 : 0);

  const emptyText = selectedTab === 'expense'
    ? (selectedPeriod === 'Monthly' ? t('statistics.no_expense_monthly') : t('statistics.no_expense_yearly'))
    : (selectedPeriod === 'Monthly' ? t('statistics.no_income_monthly') : t('statistics.no_income_yearly'));

  if (loading) {
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={[styles.container, { paddingTop: topPad }]}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{t('statistics.title')}</Text>
          </View>
          <View style={styles.loadingContent}>
            <ActivityIndicator size="large" color="#4A90E2" />
          </View>
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: topPad }]}>

        {/* Header: title + period toggle */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>{t('statistics.title')}</Text>
          <View style={styles.periodToggle}>
            <TouchableOpacity
              style={[styles.periodBtn, selectedPeriod === 'Monthly' && styles.periodBtnActive]}
              onPress={() => setSelectedPeriod('Monthly')}
              activeOpacity={0.8}>
              <Text style={[styles.periodBtnText, selectedPeriod === 'Monthly' && styles.periodBtnTextActive]}>
                {t('statistics.monthly')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.periodBtn, selectedPeriod === 'Yearly' && styles.periodBtnActive]}
              onPress={() => setSelectedPeriod('Yearly')}
              activeOpacity={0.8}>
              <Text style={[styles.periodBtnText, selectedPeriod === 'Yearly' && styles.periodBtnTextActive]}>
                {t('statistics.yearly')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Chiqim / Kirim pill tabs */}
        <View style={styles.tabSwitcher}>
          <TouchableOpacity
            style={[styles.tabBtn, selectedTab === 'expense' && styles.tabBtnExpenseActive]}
            onPress={() => setSelectedTab('expense')}
            activeOpacity={0.8}>
            <Text style={[styles.tabBtnText, selectedTab === 'expense' && styles.tabBtnTextActive]}>
              {t('statistics.expense_tab')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, selectedTab === 'income' && styles.tabBtnIncomeActive]}
            onPress={() => setSelectedTab('income')}
            activeOpacity={0.8}>
            <Text style={[styles.tabBtnText, selectedTab === 'income' && styles.tabBtnTextActive]}>
              {t('statistics.income_tab')}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4A90E2"
              colors={['#4A90E2']}
            />
          }>
          <TotalExpenses amount={totalExpenses} />
          {categories.length > 0 ? (
            <>
              <PieChartPlaceholder categories={categories} type={selectedTab} />
              <CategoryList categories={categories} />
            </>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{emptyText}</Text>
            </View>
          )}
        </ScrollView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  periodToggle: {
    flexDirection: 'row',
    backgroundColor: '#F0F4F8',
    borderRadius: 10,
    padding: 3,
    gap: 2,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  periodBtnActive: {
    backgroundColor: '#4A90E2',
    shadowColor: '#4A90E2',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 2,
  },
  periodBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#888',
  },
  periodBtnTextActive: {
    color: '#FFFFFF',
  },
  tabSwitcher: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 4,
    backgroundColor: '#F0F4F8',
    borderRadius: 14,
    padding: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabBtnExpenseActive: {
    backgroundColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabBtnIncomeActive: {
    backgroundColor: '#2ECC71',
    shadowColor: '#2ECC71',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#888',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
  },
});

export default StatisticsScreen;
