import React from 'react';
import { View, StyleSheet, ScrollView, StatusBar, ActivityIndicator, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../../components/ScreenHeader';
import PeriodToggle from '../../../components/PeriodToggle';
import TotalExpenses from '../../../components/TotalExpenses';
import PieChartPlaceholder from '../../../components/PieChartPlaceholder';
import CategoryList from '../../../components/CategoryList';
import { useStatisticsScreen } from './useStatisticsScreen';

const StatisticsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const {
    selectedPeriod,
    setSelectedPeriod,
    totalExpenses,
    categories,
    loading,
  } = useStatisticsScreen();

  if (loading) {
    return (
      <>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={[styles.container, styles.loadingContainer, { paddingTop: insets.top }]}>
          <ScreenHeader title="Statistika" />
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
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScreenHeader title="Statistika" showBackButton={false} />
        <PeriodToggle
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
        />
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <TotalExpenses amount={totalExpenses} />
          {categories.length > 0 ? (
            <>
              <PieChartPlaceholder categories={categories} />
              <CategoryList categories={categories} />
            </>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {selectedPeriod === 'Monthly'
                  ? 'Bu oy xarajatlar yoʻq'
                  : 'Bu yil xarajatlar yoʻq'}
              </Text>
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
  loadingContainer: {
    justifyContent: 'flex-start',
  },
  loadingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
