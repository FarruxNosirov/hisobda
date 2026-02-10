import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import AuthHeader from '../../components/AuthHeader';

const UZ_FLAG: React.FC = () => (
  <View style={flagStyles.wrap}>
    <View style={[flagStyles.stripe, { backgroundColor: '#0099B5' }]} />
    <View style={[flagStyles.stripe, { backgroundColor: '#FFFFFF' }]} />
    <View style={[flagStyles.stripe, { backgroundColor: '#1EB53A' }]} />
  </View>
);

const flagStyles = StyleSheet.create({
  wrap: {
    width: 24,
    height: 16,
    borderRadius: 2,
    overflow: 'hidden',
  },
  stripe: {
    flex: 1,
  },
});

type LoginScreenProps = {
  navigation: any;
};

const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const { setPhone, setConfirmationResult } = useAuth();
  const [phoneValue, setPhoneValue] = useState('');
  const [loading, setLoading] = useState(false);

  const sendCode = async () => {
    const digits = phoneValue.replace(/\D/g, '');
    if (digits.length < 9) return;
    const fullPhone = '+998' + digits;
    console.log('[Hisobda] SMS yuborilmoqda, raqam:', fullPhone);
    setLoading(true);
    try {
      const result = await auth().signInWithPhoneNumber(fullPhone);
      console.log('[Hisobda] Firebase SMS so‘rovi qabul qilindi, raqam:', fullPhone);
      setPhone(fullPhone);
      setConfirmationResult(result);
      navigation.navigate('OTP');
    } catch (err: any) {
      console.warn('[Hisobda] SMS xatosi:', err?.code, err?.message);
      const message =
        err?.message ||
        'SMS yuborishda xato. Raqamni tekshiring yoki keyinroq urinib koʻring.';
      Alert.alert('Xato', message);
    } finally {
      setLoading(false);
    }
  };

  const goToRegister = () => {
    navigation.navigate('Register');
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <AuthHeader />
          <View style={styles.panel}>
            <View style={styles.titleRow}>

              <Text style={styles.title}>Kirish</Text>
            </View>
            <Text style={styles.hint}>Telefon raqamingizni kiriting:</Text>
            <View style={styles.phoneWrap}>
              <View style={styles.countryRow}>
                <UZ_FLAG />
                <Text style={styles.countryCode}>+998</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                placeholder="99 123 45 67"
                placeholderTextColor="#AAA"
                keyboardType="phone-pad"
                value={phoneValue}
                onChangeText={t => setPhoneValue(t.replace(/\D/g, '').slice(0, 9))}
                maxLength={9}
              />
            </View>
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                (phoneValue.length < 9 || loading) && styles.primaryBtnDisabled,
              ]}
              onPress={sendCode}
              disabled={phoneValue.length < 9 || loading}>
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Kod yuborish</Text>
              )}
            </TouchableOpacity>
            <View style={styles.footer}>
              <Text style={styles.footerText}>Hisobingiz yoʻqmi?</Text>
              <TouchableOpacity onPress={goToRegister}>
                <Text style={styles.footerLink}>Roʻyxatdan oʻtish</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4A90E2',
  },
  scrollContent: {
    flexGrow: 1,

  },

  appName: {
    marginTop: 12,
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  panel: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  backBtn: {
    marginRight: 12,
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  phoneWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    marginBottom: 24,
    minHeight: 52,
  },
  countryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  countryCode: {
    fontSize: 16,
    color: '#1A1A1A',
    marginLeft: 8,
    fontWeight: '600',
  },
  phoneInput: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    paddingVertical: 14,
  },
  primaryBtn: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  primaryBtnDisabled: {
    opacity: 0.5,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  footerLink: {
    fontSize: 14,
    color: '#4A90E2',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
