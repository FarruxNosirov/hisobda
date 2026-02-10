import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import ProfileScreen from '../screens/Main/Profile/ProfileScreen';
import LanguageScreen from '../screens/Main/Profile/LanguageScreen';

export type MainStackParamList = {
  MainTabs: undefined;
  Profile: undefined;
  Language: undefined;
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
        name="Language"
        component={LanguageScreen}
        options={{ presentation: 'card' }}
      />
    </Stack.Navigator>
  );
};

export default MainNavigator;
