import './global.css';
import React from 'react';
import { View, Text, ActivityIndicator, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import useDatabase from './src/hooks/useDatabase';
import { registerForPushNotificationsAsync } from './src/utils/notifications';
import { useEffect } from 'react';

/**
 * Root App component.
 * Initializes the SQLite database before rendering the navigation.
 */
export default function App() {
  const { isReady, error } = useDatabase();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    // Request notification permissions gracefully on app startup
    registerForPushNotificationsAsync().catch(console.error);
  }, []);


  if (error) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          padding: 24,
        }}
      >
        <Text style={{ color: '#EF4444', fontSize: 18, fontWeight: '700', marginBottom: 8 }}>
          Database Error
        </Text>
        <Text style={{ color: isDark ? '#94A3B8' : '#64748B', textAlign: 'center' }}>
          {error}
        </Text>
      </View>
    );
  }

  if (!isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        }}
      >
        <ActivityIndicator size="large" color="#6366F1" />
        <Text
          style={{
            color: isDark ? '#94A3B8' : '#64748B',
            marginTop: 16,
            fontSize: 14,
          }}
        >
          Loading...
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
    </>
  );
}
