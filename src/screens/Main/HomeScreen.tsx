import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { ShoppingCart, Bus, ForkKnife } from 'phosphor-react-native';
import HomeHeader from '../../components/HomeHeader';
import SummaryCards from '../../components/SummaryCards';
import TransactionList from '../../components/TransactionList';

interface Transaction {
  id: string;
  category: string;
  categoryIcon: React.ComponentType<any>;
  name: string;
  amount: number;
  date: string;
}

const HomeScreen: React.FC = () => {
  // Mock data
  const totalBalance = 5200000;
  const thisMonthExpenses = 1200000;
  const todayExpenses = 70000;

  const transactions: Transaction[] = [
    {
      id: '1',
      category: 'Groceries',
      categoryIcon: ShoppingCart,
      name: 'Groceries',
      amount: 150000,
      date: 'Yesterday',
    },
    {
      id: '2',
      category: 'Transport',
      categoryIcon: Bus,
      name: 'Transport',
      amount: 40000,
      date: 'Today',
    },
    {
      id: '3',
      category: 'Dinner',
      categoryIcon: ForkKnife,
      name: 'Dinner',
      amount: 30000,
      date: 'Today',
    },
  ];

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <View style={styles.container}>
        <HomeHeader userName="Farrux" totalBalance={totalBalance} />
        <SummaryCards
          thisMonthExpenses={thisMonthExpenses}
          todayExpenses={todayExpenses}
        />
        <TransactionList transactions={transactions} />
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default HomeScreen;
