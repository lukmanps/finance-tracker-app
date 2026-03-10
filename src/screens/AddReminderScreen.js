import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useReminderStore from '../store/useReminderStore';

const AddReminderScreen = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  
  // Basic date offset logic for a simple picker. 
  // In a real app, use @react-native-community/datetimepicker. 
  // For simplicity, we just add days to the current date here via buttons.
  const [daysFromNow, setDaysFromNow] = useState(1);

  const { createReminder } = useReminderStore();

  const handleSave = async () => {
    if (!title.trim() || !amount.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const numAmount = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (isNaN(numAmount) || numAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const dueDateStr = new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();

    try {
      await createReminder({
        title: title.trim(),
        amount: numAmount,
        due_date: dueDateStr,
      });
      navigation.goBack();
    } catch (error) {
       Alert.alert('Error', 'Failed to save reminder');
    }
  };

  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: bgColor }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        
        {/* Title Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8, textTransform: 'uppercase' }}>
            Reminder Title
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: cardBg,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: borderColor,
              paddingHorizontal: 16,
              height: 56,
            }}
          >
            <Ionicons name="document-text-outline" size={20} color={textSecondary} style={{ marginRight: 12 }} />
            <TextInput
              style={{ flex: 1, fontSize: 16, color: textPrimary }}
              placeholder="e.g. Electricity Bill"
              placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
              value={title}
              onChangeText={setTitle}
            />
          </View>
        </View>

        {/* Amount Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8, textTransform: 'uppercase' }}>
            Amount to Pay
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: cardBg,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: borderColor,
              paddingHorizontal: 16,
              height: 56,
            }}
          >
            <Ionicons name="cash-outline" size={20} color={textSecondary} style={{ marginRight: 12 }} />
            <TextInput
              style={{ flex: 1, fontSize: 16, color: textPrimary }}
              placeholder="0.00"
              placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>
        </View>

        {/* Due Date Helper */}
        <View style={{ marginBottom: 32 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8, textTransform: 'uppercase' }}>
            Due Date (Days from now)
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {[0, 1, 3, 7, 14, 30].map(days => (
                  <TouchableOpacity
                    key={days}
                    onPress={() => setDaysFromNow(days)}
                    style={{
                        paddingVertical: 10,
                        paddingHorizontal: 16,
                        borderRadius: 12,
                        backgroundColor: daysFromNow === days ? '#6366F1' : cardBg,
                        borderWidth: 1,
                        borderColor: daysFromNow === days ? '#6366F1' : borderColor,
                    }}
                  >
                      <Text style={{ 
                          color: daysFromNow === days ? '#FFF' : textPrimary,
                          fontWeight: '600'
                      }}>
                          {days === 0 ? 'Today' : `+${days}d`}
                      </Text>
                  </TouchableOpacity>
              ))}
          </View>
          <Text style={{ color: textSecondary, fontSize: 12, marginTop: 12 }}>
            A notification will be sent at 9:00 AM on the selected day. (If "Today" is selected and it's past 9 AM, it will fire 1 min from now for testing).
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          style={{
            backgroundColor: '#6366F1',
            borderRadius: 16,
            height: 56,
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
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
            Save Reminder
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddReminderScreen;
