import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'react-native';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import AnalyticsScreen from '../screens/AnalyticsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddExpenseScreen from '../screens/AddExpenseScreen';
import AddIncomeScreen from '../screens/AddIncomeScreen';
import EditTransactionScreen from '../screens/EditTransactionScreen';
import CategoryManagerScreen from '../screens/CategoryManagerScreen';
import RemindersScreen from '../screens/RemindersScreen';
import AddReminderScreen from '../screens/AddReminderScreen';

const DashStack = createNativeStackNavigator();
const TransStack = createNativeStackNavigator();
const AnalyStack = createNativeStackNavigator();
const SettStack = createNativeStackNavigator();

/**
 * Shared screen options for consistent header styling.
 */
const useScreenOptions = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  return {
    headerStyle: {
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
    },
    headerTintColor: isDark ? '#F8FAFC' : '#1E293B',
    headerTitleStyle: {
      fontWeight: '700',
      fontSize: 18,
    },
    headerShadowVisible: false,
    contentStyle: {
      backgroundColor: isDark ? '#0F172A' : '#F1F5F9',
    },
  };
};

export const DashboardStack = () => {
  const screenOptions = useScreenOptions();
  return (
    <DashStack.Navigator screenOptions={screenOptions}>
      <DashStack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <DashStack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{ title: 'Add Expense', presentation: 'modal' }}
      />
      <DashStack.Screen
        name="AddIncome"
        component={AddIncomeScreen}
        options={{ title: 'Add Income', presentation: 'modal' }}
      />
      <DashStack.Screen
        name="Reminders"
        component={RemindersScreen}
        options={{ title: 'Upcoming Bills' }}
      />
      <DashStack.Screen
        name="AddReminder"
        component={AddReminderScreen}
        options={{ title: 'Add Reminder', presentation: 'modal' }}
      />
    </DashStack.Navigator>
  );
};

export const TransactionsStack = () => {
  const screenOptions = useScreenOptions();
  return (
    <TransStack.Navigator screenOptions={screenOptions}>
      <TransStack.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: 'Transactions' }}
      />
      <TransStack.Screen
        name="EditTransaction"
        component={EditTransactionScreen}
        options={{ title: 'Edit Transaction' }}
      />
    </TransStack.Navigator>
  );
};

export const AnalyticsStack = () => {
  const screenOptions = useScreenOptions();
  return (
    <AnalyStack.Navigator screenOptions={screenOptions}>
      <AnalyStack.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{ title: 'Analytics' }}
      />
    </AnalyStack.Navigator>
  );
};

export const SettingsStack = () => {
  const screenOptions = useScreenOptions();
  return (
    <SettStack.Navigator screenOptions={screenOptions}>
      <SettStack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
      <SettStack.Screen
        name="CategoryManager"
        component={CategoryManagerScreen}
        options={{ title: 'Manage Categories' }}
      />
    </SettStack.Navigator>
  );
};
