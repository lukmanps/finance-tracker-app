import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme, View, Text } from 'react-native';
import useReminderStore from '../store/useReminderStore';
import {
  DashboardStack,
  TransactionsStack,
  AnalyticsStack,
  SettingsStack,
} from './StackNavigators';

const Tab = createBottomTabNavigator();

/**
 * Bottom tab navigator with 4 tabs.
 * Icon and color adapt to light/dark mode.
 */
const BottomTabNavigator = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { upcomingCount } = useReminderStore();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          let isNotification = false;
          switch (route.name) {
            case 'DashboardTab':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'TransactionsTab':
              iconName = focused ? 'logo-usd' : 'logo-usd';
              break;
            case 'AnalyticsTab':
              iconName = focused ? 'notifications' : 'notifications-outline';
              isNotification = true;
              break;
            case 'SettingsTab':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
            default:
              iconName = 'ellipse';
          }

          return (
            <View>
              {route.name === 'TransactionsTab' ? (
                <View style={{ backgroundColor: color, borderRadius: 12, padding: 2 }}>
                  <Ionicons name={iconName} size={size - 4} color={focused ? '#16221A' : '#16221A'} />
                </View>
              ) : (
                <Ionicons name={iconName} size={size} color={color} />
              )}
              {isNotification && upcomingCount > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    right: -2,
                    top: -2,
                    backgroundColor: '#F87171',
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    borderWidth: 2,
                    borderColor: '#16221A',
                  }}
                />
              )}
            </View>
          );
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#64748B',
        tabBarItemStyle: {
          paddingBottom: 0,
          paddingTop: 0,
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: 16,
          left: 24,
          right: 24,
          backgroundColor: '#16221A',
          borderRadius: 36,
          height: 64,
          borderTopWidth: 0,
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.25,
          shadowRadius: 10,
          paddingHorizontal: 16,
          paddingBottom: 0,
        },
      })}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStack}
      />
      <Tab.Screen
        name="TransactionsTab"
        component={TransactionsStack}
      />
      <Tab.Screen
        name="AnalyticsTab"
        component={AnalyticsStack}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStack}
      />
    </Tab.Navigator>
  );
};

export default BottomTabNavigator;
