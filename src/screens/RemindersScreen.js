import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useReminderStore from '../store/useReminderStore';
import { formatCurrency, formatDate } from '../utils/formatters';

const RemindersScreen = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const { reminders, fetchReminders, payReminder, removeReminder, isLoading } = useReminderStore();

  useEffect(() => {
    fetchReminders();
  }, []);

  const handlePay = (id) => {
    Alert.alert('Mark as Paid', 'Are you sure you want to mark this reminder as paid?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Mark Paid', onPress: () => payReminder(id) },
    ]);
  };

  const handleDelete = (id) => {
    Alert.alert('Delete Reminder', 'Are you sure you want to delete this reminder? This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', onPress: () => removeReminder(id), style: 'destructive' },
    ]);
  };

  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';

  const renderItem = ({ item }) => {
    const isOverdue = new Date(item.due_date) < new Date() && !item.is_paid;

    return (
      <View
        style={{
          backgroundColor: cardBg,
          padding: 16,
          marginHorizontal: 16,
          marginBottom: 12,
          borderRadius: 16,
          borderWidth: 1,
          borderColor: borderColor,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.2 : 0.05,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '700', color: textPrimary }}>
              {item.title}
            </Text>
            <Text style={{ fontSize: 14, color: isOverdue ? '#EF4444' : textSecondary, marginTop: 4 }}>
              Due: {formatDate(item.due_date)} {isOverdue && '(Overdue)'}
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#6366F1', marginTop: 8 }}>
              {formatCurrency(item.amount)}
            </Text>
          </View>
          
          <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: 12 }}>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>

            {!item.is_paid ? (
              <TouchableOpacity
                onPress={() => handlePay(item.id)}
                style={{
                  backgroundColor: '#10B981',
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 8,
                }}
              >
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Mark Paid</Text>
              </TouchableOpacity>
            ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                    <Text style={{ color: '#10B981', fontSize: 12, fontWeight: '600', marginLeft: 4 }}>Paid</Text>
                </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      <FlatList
        data={reminders}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingVertical: 16, paddingBottom: 100 }}
        refreshing={isLoading}
        onRefresh={fetchReminders}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', marginTop: 60, paddingHorizontal: 32 }}>
            <Ionicons name="calendar-outline" size={64} color={textSecondary} />
            <Text style={{ fontSize: 16, fontWeight: '600', color: textPrimary, marginTop: 16 }}>
              No Reminders
            </Text>
            <Text style={{ fontSize: 14, color: textSecondary, textAlign: 'center', marginTop: 8 }}>
              Tap the + button to schedule upcoming bills or payments.
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        onPress={() => navigation.navigate('AddReminder')}
        style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: '#6366F1',
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: '#6366F1',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

export default RemindersScreen;
