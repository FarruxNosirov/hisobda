import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CaretLeft, Eye, EyeSlash } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../context/AuthContext';
import { splitFullName } from '../../../utils/nameHelpers';
import { apiGetProfile } from '../../../services/api';

type Section = 'name' | 'phone' | 'password';

const EditProfileScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { user, updateProfile, changePhone, changePassword } = useAuth();

  const currentFullName = [user?.firstName, user?.familyName]
    .filter(Boolean)
    .join(' ');

  const [fullName, setFullName] = useState(currentFullName);
  const [phone, setPhone] = useState('');
  const [phonePassword, setPhonePassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState<Section | null>(null);
  // Telefon local SQLite'da saqlanmaydi — backend'dan olamiz
  const [currentPhone, setCurrentPhone] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiGetProfile()
      .then(p => {
        if (!cancelled) setCurrentPhone(p.phone);
      })
      .catch(() => {
        // Oflayn — raqam ko'rsatilmaydi, qolgan tahrirlash ishlayveradi
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const topPad = Math.max(insets.top, Platform.OS === 'android' ? 24 : 0);

  const run = async (section: Section, fn: () => Promise<void>, successKey: string) => {
    setBusy(section);
    try {
      await fn();
      Alert.alert(t('common.success'), t(successKey));
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.message || t('edit_profile.save_error'));
    } finally {
      setBusy(null);
    }
  };

  const saveName = () => {
    if (!fullName.trim()) {
      Alert.alert(t('common.error'), t('edit_profile.name_required'));
      return;
    }
    const { firstName, familyName } = splitFullName(fullName);
    run('name', () => updateProfile(firstName, familyName), 'edit_profile.name_saved');
  };

  const savePhone = () => {
    if (!phone.trim()) {
      Alert.alert(t('common.error'), t('auth.phone_required'));
      return;
    }
    run(
      'phone',
      async () => {
        const updated = await changePhone(phone.trim(), phonePassword);
        setCurrentPhone(updated);
        setPhone('');
        setPhonePassword('');
      },
      'edit_profile.phone_saved',
    );
  };

  const savePassword = () => {
    if (newPassword.length < 6) {
      Alert.alert(t('common.error'), t('auth.password_too_short'));
      return;
    }
    run(
      'password',
      async () => {
        await changePassword(currentPassword, newPassword);
        setCurrentPassword('');
        setNewPassword('');
      },
      'edit_profile.password_saved',
    );
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <View style={[styles.container, { paddingTop: topPad }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <CaretLeft size={24} color="#1A1A1A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('edit_profile.title')}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={topPad + 60}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled">
            {/* Ism va familiya */}
            <Text style={styles.sectionTitle}>{t('edit_profile.name_section')}</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder={t('auth.full_name_placeholder')}
              placeholderTextColor="#AAA"
              autoCapitalize="words"
            />
            <TouchableOpacity
              style={[styles.saveBtn, busy === 'name' && styles.saveBtnBusy]}
              onPress={saveName}
              disabled={busy !== null}>
              {busy === 'name' ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>{t('common.save')}</Text>
              )}
            </TouchableOpacity>

            {/* Telefon */}
            <Text style={styles.sectionTitle}>{t('edit_profile.phone_section')}</Text>
            <Text style={styles.currentValue}>
              {t('edit_profile.current_phone')}: {currentPhone || '—'}
            </Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder={t('edit_profile.new_phone')}
              placeholderTextColor="#AAA"
              keyboardType="phone-pad"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              value={phonePassword}
              onChangeText={setPhonePassword}
              placeholder={t('edit_profile.current_password')}
              placeholderTextColor="#AAA"
              secureTextEntry
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={[styles.saveBtn, busy === 'phone' && styles.saveBtnBusy]}
              onPress={savePhone}
              disabled={busy !== null}>
              {busy === 'phone' ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>{t('edit_profile.change_phone')}</Text>
              )}
            </TouchableOpacity>

            {/* Parol */}
            <Text style={styles.sectionTitle}>{t('edit_profile.password_section')}</Text>
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder={t('edit_profile.current_password')}
              placeholderTextColor="#AAA"
              secureTextEntry
              autoCapitalize="none"
            />
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder={t('edit_profile.new_password')}
                placeholderTextColor="#AAA"
                secureTextEntry={!showPw}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPw(v => !v)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                {showPw ? (
                  <EyeSlash size={22} color="#888" />
                ) : (
                  <Eye size={22} color="#888" />
                )}
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.saveBtn, busy === 'password' && styles.saveBtnBusy]}
              onPress={savePassword}
              disabled={busy !== null}>
              {busy === 'password' ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>
                  {t('edit_profile.change_password')}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  headerSpacer: {
    width: 24,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 24,
    marginBottom: 12,
  },
  currentValue: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
    marginBottom: 12,
    minHeight: 52,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 12,
    minHeight: 52,
    paddingRight: 12,
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
  },
  eyeButton: {
    paddingHorizontal: 4,
  },
  saveBtn: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  saveBtnBusy: {
    opacity: 0.7,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default EditProfileScreen;
