import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import ProfileAvatar from './ProfileAvatar';
import { formatAmount } from '../utils/moneyHelpers';

interface HomeHeaderProps {
  userName: string;
  totalBalance: number;
  userInitial?: string;
}

const HomeHeader: React.FC<HomeHeaderProps> = ({ userName, totalBalance, userInitial = 'F' }) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0);

  const onProfilePress = () => {
    navigation.navigate('Profile' as never);
  };

  return (
    <View style={[
      styles.headerGradient,
      { paddingTop: topInset }
    ]}>
      <View style={styles.headerContent}>
        <View style={styles.headerTop}>
          <TouchableOpacity />
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.profileIcon} onPress={onProfilePress} activeOpacity={0.7}>
              <ProfileAvatar initial={userInitial} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.greetingSection}>
          <Text style={styles.greeting}>{t('home.greeting', { name: userName })}</Text>
          <Text style={styles.balanceLabel}>{t('home.balance_label')}</Text>
          <Text style={styles.balanceAmount}>
            {formatAmount(totalBalance)} UZS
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
