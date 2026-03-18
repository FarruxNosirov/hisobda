import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthHeader from '../../components/AuthHeader';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { getFirstUser } from '../../database/userService';

type LoginScreenProps = {
  navigation: any;
};

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { login } = useAuth();
  const { t } = useTranslation();
  const existingUser = getFirstUser();

  if (existingUser) {
    return (
      <>
        <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
        <SafeAreaView style={styles.container} edges={['top']}>
          <AuthHeader />
          <View style={styles.panel}>
            <Text style={styles.title}>
              {t('auth.welcome_back', { name: existingUser.firstName })}
            </Text>
            <Text style={styles.subtitle}>
              {t('auth.account_saved')}
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={login}>
              <Text style={styles.primaryBtnText}>{t('auth.continue')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() => navigation.navigate('Register')}>
              <Text style={styles.secondaryBtnText}>{t('auth.create_new')}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <SafeAreaView style={styles.container} edges={['top']}>
        <AuthHeader />
        <View style={styles.panel}>
          <Text style={styles.title}>{t('auth.welcome')}</Text>
          <Text style={styles.subtitle}>
            {t('auth.welcome_subtitle')}
          </Text>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => navigation.navigate('Register')}>
            <Text style={styles.primaryBtnText}>{t('auth.register')}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4A90E2',
  },
  panel: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
    paddingHorizontal: 8,
  },
  primaryBtn: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  secondaryBtn: {
    paddingVertical: 12,
  },
  secondaryBtnText: {
    fontSize: 14,
    color: '#999',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
