import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CaretLeft, Globe, SignOut, UserCircle } from 'phosphor-react-native';
import { useAuth } from '../../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import ProfileAvatar from '../../../components/ProfileAvatar';
import ProfileOptionItem from '../../../components/ProfileOptionItem';

interface ProfileOption {
  id: string;
  icon: React.ComponentType<any>;
  iconBg: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightContent?: React.ReactNode;
}

const ProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { logout, user } = useAuth();
  const { t } = useTranslation();

  const firstName = user?.firstName || '';
  const familyName = user?.familyName || '';
  const fullName = [firstName, familyName].filter(Boolean).join(' ') || 'Foydalanuvchi';
  const initial = firstName?.[0] || familyName?.[0] || '?';

  const handleLogout = () => {
    Alert.alert(
      t('profile.logout_title'),
      t('profile.logout_confirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('profile.logout'), style: 'destructive', onPress: () => logout() },
      ]
    );
  };

  const profileOptions: ProfileOption[] = [
    {
      id: 'edit',
      icon: UserCircle,
      iconBg: '#EDE7F6',
      title: t('edit_profile.title'),
      subtitle: t('edit_profile.subtitle'),
      onPress: () => navigation.navigate('EditProfile' as never),
    },
    {
      id: 'language',
      icon: Globe,
      iconBg: '#E3F2FD',
      title: t('profile.language'),
      subtitle: t('profile.language_subtitle'),
      rightContent: <Text style={styles.optionValue}>{t('common.language_name')}</Text>,
      onPress: () => navigation.navigate('Language' as never),
    },
  ];

  const topInset = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0);

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <View style={[styles.container, { paddingTop: topInset }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <CaretLeft size={24} color="#fff" weight="bold" />
          </TouchableOpacity>

        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.profileSection}>
            <View style={styles.avatarWrapper}>
              <ProfileAvatar initial={initial} size={100} />
            </View>
            <Text style={styles.userName}>{fullName}</Text>
            <Text style={styles.phone}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('uz-UZ') : ''}</Text>
          </View>

          <View style={styles.optionsCard}>
            {profileOptions.map((opt) => (
              <ProfileOptionItem
                key={opt.id}
                icon={opt.icon}
                iconBg={opt.iconBg}
                title={opt.title}
                subtitle={opt.subtitle}
                onPress={opt.onPress}
                rightContent={opt.rightContent}
              />
            ))}
          </View>
        </ScrollView>

        <View style={[styles.logoutButtonContainer, { paddingBottom: Math.max(insets.bottom, 20) }]}>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.8}>
            <SignOut size={24} color="#FFFFFF" weight="bold" />
            <Text style={styles.logoutButtonText}>{t('profile.logout')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4A90E2',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    padding: 4,
    bottom: -15
  },
  settingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingsText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: 30,
    paddingTop: 30,
  },
  scrollContent: {
    paddingBottom: 20,
    flexGrow: 1,
  },
  profileSection: {
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 30,

  },
  avatarWrapper: {
    marginBottom: 16,
    backgroundColor: '#4A90E2',
    borderRadius: 100,
    padding: 5,

  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 6,
  },
  phone: {
    fontSize: 16,
    color: '#666',
    marginBottom: 12,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFD54F',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  optionsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    gap: 10,

  },
  optionValue: {
    fontSize: 14,
    color: '#666',
  },
  logoutButtonContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 16,
    backgroundColor: '#FFFFFF',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#E53935',
    paddingVertical: 16,
    borderRadius: 12,
  },
  logoutButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default ProfileScreen;
