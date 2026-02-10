import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { House, ChartPie, Plus } from 'phosphor-react-native';
import HomeScreen from '../screens/Main/HomeScreen';
import AddExpenseScreen from '../screens/Main/AddExpenseScreen';
import StatisticsScreen from '../screens/Main/StatisticsScreen';

const Tab = createBottomTabNavigator();


const HomeIcon = ({ color, size }: { color: string; size?: number }) => (
  <House size={size || 24} color={color} weight="fill" />
);

const StatisticsIcon = ({ color, size }: { color: string; size?: number }) => (
  <ChartPie size={size || 24} color={color} weight="fill" />
);

const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5E5',
          paddingTop: 12,
          paddingBottom: 30,
          height: 90,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 5,
        },
        tabBarActiveTintColor: '#4A90E2',
        tabBarInactiveTintColor: '#999',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <HomeIcon color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Add"
        component={AddExpenseScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: props => <AddButtonWrapper {...props} />,
        }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{
          tabBarLabel: 'Statistika',
          tabBarIcon: ({ color, size }) => (
            <StatisticsIcon color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const AddButtonWrapper: React.FC<any> = props => {
  return (
    <TouchableOpacity
      {...props}
      style={[props.style, styles.addButtonWrapper]}>
      <View style={styles.addButton}>
        <Plus size={32} color="#FFFFFF" weight="bold" />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  addButtonWrapper: {
    top: -30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default TabNavigator;
