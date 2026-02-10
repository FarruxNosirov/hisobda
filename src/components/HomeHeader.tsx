import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { House, Bell } from 'phosphor-react-native';
import ProfileAvatar from './ProfileAvatar';

interface HomeHeaderProps {
  userName: string;
  totalBalance: number;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({ userName, totalBalance }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      styles.headerGradient,
      Platform.OS === 'ios' && { paddingTop: insets.top }
    ]}>
      <View style={styles.headerContent}>
        <View style={styles.headerTop}>
          <TouchableOpacity>
            <House size={24} color="#FFFFFF" weight="fill" />
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.notificationIcon}>
              <Bell size={24} color="#FFFFFF" weight="fill" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.profileIcon}>
              <ProfileAvatar initial="F" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>Hello, {userName} 👋</Text>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>
            uzs {totalBalance.toLocaleString('uz-UZ')}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerGradient: {
    backgroundColor: '#4A90E2',
    paddingBottom: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  notificationIcon: {
    padding: 5,
  },
  profileIcon: {
    padding: 2,
  },
  greetingSection: {
    marginTop: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  balanceLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default HomeHeader;
