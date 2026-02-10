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
  ActivityIndicator,
  Alert,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { User } from 'phosphor-react-native';
import AuthHeader from '../../components/AuthHeader';
import { useAuth } from '../../context/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

type RegisterScreenProps = {
  navigation: any;
};

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const { completeRegistration, phone } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!firstName.trim() || !familyName.trim()) return;
    const user = auth().currentUser;
    if (!user) {
      Alert.alert('Xato', 'Foydalanuvchi topilmadi. Iltimos, qayta kirib koʻring.');
      return;
    }
    setLoading(true);
    try {
      await firestore().collection('users').doc(user.uid).set({
        phone: phone || user.phoneNumber || '',
        firstName: firstName.trim(),
        familyName: familyName.trim(),
        createdAt: firestore.FieldValue.serverTimestamp(),
      });
      console.log('[Hisobda] Profil Firestore\'ga saqlandi:', user.uid);
      completeRegistration();
    } catch (err: any) {
      console.warn('[Hisobda] Profil saqlashda xato:', err);
      Alert.alert(
        'Xato',
        err?.message || 'Profil saqlashda xato. Iltimos, qayta urinib koʻring.'
      );
    } finally {
      setLoading(false);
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
                  (!firstName.trim() || !familyName.trim() || loading) && styles.primaryBtnDisabled,
                ]}
                onPress={submit}
                disabled={!firstName.trim() || !familyName.trim() || loading}>
                {loading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryBtnText}>Roʻyxatdan oʻtish</Text>
                )}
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
