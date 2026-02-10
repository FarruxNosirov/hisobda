import React from 'react';
import { View, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ShoppingCart,
  Bus,
  ForkKnife,
  House,
  Package,
} from 'phosphor-react-native';
import ScreenHeader from '../../components/ScreenHeader';
import PeriodToggle from '../../components/PeriodToggle';
import TotalExpenses from '../../components/TotalExpenses';
import PieChartPlaceholder from '../../components/PieChartPlaceholder';
import CategoryList from '../../components/CategoryList';

interface ExpenseCategory {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  amount: number;
  percentage: number;
  color: string;
}

const StatisticsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = React.useState<'Monthly' | 'Yearly'>('Monthly');

  const totalExpenses = 1200000;

  const categories: ExpenseCategory[] = [
    { id: '1', name: 'Produktlar', icon: ShoppingCart, amount: 540000, percentage: 45, color: '#4A90E2' },
    { id: '2', name: 'Transport', icon: Bus, amount: 240000, percentage: 20, color: '#FF6B6B' },
    { id: '3', name: 'Avqat', icon: ForkKnife, amount: 180000, percentage: 15, color: '#FFA500' },
    { id: '4', name: 'Ijara', icon: House, amount: 120000, percentage: 10, color: '#9B59B6' },
    { id: '5', name: 'Boshqa', icon: Package, amount: 120000, percentage: 10, color: '#95A5A6' },
  ];

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <ScreenHeader title="Statistika" />
        <PeriodToggle
          selectedPeriod={selectedPeriod}
          onPeriodChange={setSelectedPeriod}
        />
        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <TotalExpenses amount={totalExpenses} />
          <PieChartPlaceholder categories={categories} />
          <CategoryList categories={categories} />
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
  content: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
});

export default StatisticsScreen;
