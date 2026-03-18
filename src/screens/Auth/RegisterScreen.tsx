import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import AuthHeader from '../../components/AuthHeader';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';

type RegisterScreenProps = {
  navigation: any;
};

const RegisterScreen: React.FC<RegisterScreenProps> = () => {
  const { register } = useAuth();
  const { t } = useTranslation();
  const [firstName, setFirstName] = useState('');
  const [familyName, setFamilyName] = useState('');

  const submit = () => {
    if (!firstName.trim() || !familyName.trim()) return;
    try {
      register(firstName.trim(), familyName.trim());
    } catch (err: any) {
      Alert.alert(t('common.error'), err?.message || t('auth.create_error'));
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
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <AuthHeader />
            <View style={styles.panel}>
              <Text style={styles.title}>{t('auth.register')}</Text>
              <Text style={styles.hint}>
                {t('auth.register_hint')}
              </Text>
              <TextInput
                style={styles.inputField}
                placeholder={t('auth.first_name_placeholder')}
                placeholderTextColor="#AAA"
                value={firstName}
                onChangeText={setFirstName}
              />
              <TextInput
                style={styles.inputField}
                placeholder={t('auth.last_name_placeholder')}
                placeholderTextColor="#AAA"
                value={familyName}
                onChangeText={setFamilyName}
              />
              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (!firstName.trim() || !familyName.trim()) && styles.primaryBtnDisabled,
                ]}
                onPress={submit}
                disabled={!firstName.trim() || !familyName.trim()}>
                <Text style={styles.primaryBtnText}>{t('auth.start')}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E8F2FC',
  },
  scrollContent: {
    flexGrow: 1,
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
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    textAlign: 'center',
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  inputField: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
    marginBottom: 16,
    minHeight: 52,
  },
  primaryBtn: {
    backgroundColor: '#4A90E2',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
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
});

export default RegisterScreen;
