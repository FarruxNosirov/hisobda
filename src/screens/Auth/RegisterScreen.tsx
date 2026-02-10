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
} from 'react-native';
import { User } from 'phosphor-react-native';
import AuthHeader from '../../components/AuthHeader';
import { useAuth } from '../../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

type RegisterScreenProps = {
  navigation: any;
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { completeRegistration } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [familyName, setFamilyName] = useState('');

  const submit = () => {
    if (firstName.trim() && familyName.trim()) {
      completeRegistration();
    }
  };

  const goToLogin = () => {
    navigation.replace('Login');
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
              <Text style={styles.title}>Roʻyxatdan oʻtish</Text>
              <Text style={styles.hint}>
                Iltimos, shaxsiy maʼlumotlaringizni kiriting:
              </Text>
              <View style={styles.inputWrap}>
                <User size={20} color="#999" weight="regular" />
                <TextInput
                  style={styles.input}
                  placeholder="Masalan, Akmaljon"
                  placeholderTextColor="#AAA"
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
              <View style={styles.inputWrap}>
                <User size={20} color="#999" weight="regular" />
                <TextInput
                  style={styles.input}
                  placeholder="Masalan, Akmalov"
                  placeholderTextColor="#AAA"
                  value={familyName}
                  onChangeText={setFamilyName}
                />
              </View>
              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (!firstName.trim() || !familyName.trim()) && styles.primaryBtnDisabled,
                ]}
                onPress={submit}
                disabled={!firstName.trim() || !familyName.trim()}>
                <Text style={styles.primaryBtnText}>Roʻyxatdan oʻtish</Text>
              </TouchableOpacity>
              <View style={styles.footer}>
                <Text style={styles.footerText}>Allaqachon hisobingiz bormi?</Text>
                <TouchableOpacity onPress={goToLogin}>
                  <Text style={styles.footerLink}>Kirish</Text>
                </TouchableOpacity>
              </View>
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
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 14,
    marginBottom: 16,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
    marginLeft: 12,
    paddingVertical: 14,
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

export default RegisterScreen;
