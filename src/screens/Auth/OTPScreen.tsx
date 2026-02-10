import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { OtpInput } from 'react-native-otp-entry';
import { CaretLeft } from 'phosphor-react-native';
import AuthHeader from '../../components/AuthHeader';
import { useAuth } from '../../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

type OTPScreenProps = {
  navigation: any;
};

const OTP_LENGTH = 6;

const OTPScreen: React.FC<OTPScreenProps> = ({ navigation }) => {
  const { phone, confirmCode } = useAuth();
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    if (otp.length !== OTP_LENGTH) return;
    setSubmitting(true);
    try {
      await confirmCode(otp);
      // onAuthStateChanged will switch to main app (TabNavigator)
    } catch (err: any) {
      const message =
        err?.message || 'Kod notoʻgʻri yoki muddati oʻtgan. Qayta kod soʻrang.';
      Alert.alert('Tasdiqlash xatosi', message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
      <SafeAreaView style={styles.container} edges={['top']}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0}>
          <AuthHeader />
          <View style={styles.panel}>
            <View style={styles.titleRow}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backBtn}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
                <CaretLeft size={24} color="#333" weight="bold" />
              </TouchableOpacity>
              <Text style={styles.title}>Tasdiqlash kodi</Text>
            </View>
            <Text style={styles.hint}>
              {phone} raqamiga yuborilgan 6 xonali kodni kiriting:
            </Text>
            <OtpInput
              numberOfDigits={OTP_LENGTH}
              type="numeric"
              focusColor="#4A90E2"
              onTextChange={setOtp}
              onFilled={submit}
              theme={otpTheme}
            />
            <TouchableOpacity
              style={[
                styles.primaryBtn,
                (otp.length !== OTP_LENGTH || submitting) && styles.primaryBtnDisabled,
              ]}
              onPress={submit}
              disabled={otp.length !== OTP_LENGTH || submitting}>
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Tasdiqlash</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
};

const otpTheme = {
  containerStyle: { width: 'auto' as const, marginBottom: 24 },
  pinCodeContainerStyle: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: 44,
    height: 52,
  },
  pinCodeTextStyle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: '#1A1A1A',
  },
  placeholderTextStyle: { color: '#AAA' },
  focusedPinCodeContainerStyle: {
    borderColor: '#4A90E2',
    borderWidth: 2,
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F2FC',
  },
  panel: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  backBtn: {
    marginRight: 12,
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
  primaryBtn: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryBtnDisabled: {
    opacity: 0.5,
  },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default OTPScreen;
