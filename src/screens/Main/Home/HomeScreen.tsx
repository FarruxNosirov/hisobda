import React from 'react';
import { View, StyleSheet, StatusBar, ActivityIndicator } from 'react-native';
import HomeHeader from '../../../components/HomeHeader';
import SummaryCards from '../../../components/SummaryCards';
import TransactionList from '../../../components/TransactionList';
import { useHomeScreen } from './useHomeScreen';

const HomeScreen: React.FC = () => {
  const {
    userName,
    totalBalance,
    thisMonthExpenses,
    todayExpenses,
    transactions,
    loading,
  } = useHomeScreen();

  if (loading) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
        <View style={[styles.container, styles.loadingContainer]}>
          <ActivityIndicator size="large" color="#4A90E2" />
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <View style={styles.container}>
        <HomeHeader
          userName={userName}
          totalBalance={totalBalance}
          userInitial={userName[0]?.toUpperCase() || 'F'}
        />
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
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HomeScreen;
