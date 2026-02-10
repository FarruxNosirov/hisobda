import React, { useState, useEffect } from 'react';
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
import { CaretLeft, Globe, Lock, SignOut } from 'phosphor-react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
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
  const { logout } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    const user = auth().currentUser;
    if (!user) return;

    setPhone(user.phoneNumber || '');

    firestore()
      .collection('users')
      .doc(user.uid)
      .get()
      .then(doc => {
        const data = doc.data();
        if (data) {
          setFirstName(data.firstName || '');
          setFamilyName(data.familyName || '');
          setPhone(data.phone || user.phoneNumber || '');
        }
      })
      .catch(err => console.warn('[Hisobda] Profil olishda xato:', err));
  }, []);

  const fullName = [firstName, familyName].filter(Boolean).join(' ') || 'Foydalanuvchi';
  const initial = firstName?.[0] || familyName?.[0] || '?';

  const formatPhone = (p: string) => {
    const digits = p.replace(/\D/g, '');
    if (digits.length >= 9) {
      return `+998 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
    }
    return p;
  };

  const handleLogout = () => {
    Alert.alert(
      'Hisobdan chiqish',
      'Rostan ham hisobdan chiqmoqchimisiz?',
      [
        { text: 'Bekor qilish', style: 'cancel' },
        { text: 'Chiqish', style: 'destructive', onPress: () => logout() },
      ]
    );
  };

  const profileOptions: ProfileOption[] = [
    {
      id: 'language',
      icon: Globe,
      iconBg: '#E3F2FD',
      title: 'Til',
      subtitle: "Tilni o'zgartirish",
      rightContent: <Text style={styles.optionValue}>Oʻzbek</Text>,
      onPress: () => navigation.navigate('Language' as never),
    },
    {
      id: 'security',
      icon: Lock,
      iconBg: '#FFF8E1',
      title: 'Xavfsizlik',
      subtitle: 'Parol, savollar',
      onPress: () => { },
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
            <Text style={styles.phone}>{formatPhone(phone)}</Text>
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
            <Text style={styles.logoutButtonText}>Chiqish</Text>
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
