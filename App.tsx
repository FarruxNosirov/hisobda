import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import AuthNavigator from './src/navigation/AuthNavigator';
import MainNavigator from './src/navigation/MainNavigator';
import '@react-native-firebase/app';

function AppContent() {
  const { isLoggedIn, isLoadingAuth, needsRegistration } = useAuth();
  if (isLoadingAuth) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4A90E2" />
      </View>
    );
  }
  // Agar kirilgan lekin profil yo'q bo'lsa, Register ekraniga yo'naltirish
  if (isLoggedIn && needsRegistration) {
    return <AuthNavigator initialRouteName="Register" />;
  }
  return isLoggedIn ? <MainNavigator /> : <AuthNavigator />;
}

function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer>
          <AppContent />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;
