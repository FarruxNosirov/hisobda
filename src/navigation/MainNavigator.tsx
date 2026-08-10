import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import ProfileScreen from '../screens/Main/Profile/ProfileScreen';
import LanguageScreen from '../screens/Main/Profile/LanguageScreen';
import EditProfileScreen from '../screens/Main/Profile/EditProfileScreen';
import SavingsScreen from '../screens/Main/Savings/SavingsScreen';

export type MainStackParamList = {
  MainTabs: undefined;
  Profile: undefined;
  EditProfile: undefined;
  Language: undefined;
  Savings: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfileScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen
        name="Language"
        component={LanguageScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen
        name="Savings"
        component={SavingsScreen}
        options={{ presentation: 'card' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
