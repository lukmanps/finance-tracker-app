import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useIncomeStore from '../store/useIncomeStore';
import useCategoryStore from '../store/useCategoryStore';
import { validateTransaction } from '../utils/validators';
import { getTodayISO } from '../utils/formatters';

/**
 * Add Income screen with form validation and category picker.
 */
const AddIncomeScreen = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { addIncome } = useIncomeStore();
  const { incomeCategories, fetchCategories } = useCategoryStore();

  const [source, setSource] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(null);
  const [date, setDate] = useState(getTodayISO());
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSubmit = async () => {
    const validationErrors = validateTransaction({
      title: source,
      amount,
      categoryId,
      date,
    });

    if (validationErrors) {
      // Map title error to source
      if (validationErrors.title) {
        validationErrors.source = validationErrors.title;
        delete validationErrors.title;
      }
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      await addIncome({
        source: source.trim(),
        amount: parseFloat(amount),
        categoryId,
        date,
        notes: notes.trim(),
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save income. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Colors
  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? '#0F172A' : '#F8FAFC';
  const borderColor = isDark ? '#334155' : '#E2E8F0';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: bgColor }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Source Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            Source *
          </Text>
          <TextInput
            value={source}
            onChangeText={(text) => { setSource(text); setErrors(e => ({ ...e, source: null })); }}
            placeholder="e.g. Monthly Salary"
            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
            style={{
              backgroundColor: inputBg,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: textPrimary,
              borderWidth: 1.5,
              borderColor: errors.source ? '#EF4444' : borderColor,
            }}
          />
          {errors.source && (
            <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.source}</Text>
          )}
        </View>

        {/* Amount Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            Amount *
          </Text>
          <TextInput
            value={amount}
            onChangeText={(text) => { setAmount(text); setErrors(e => ({ ...e, amount: null })); }}
            placeholder="0.00"
            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
            keyboardType="decimal-pad"
            style={{
              backgroundColor: inputBg,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 24,
              fontWeight: '700',
              color: textPrimary,
              borderWidth: 1.5,
              borderColor: errors.amount ? '#EF4444' : borderColor,
            }}
          />
          {errors.amount && (
            <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.amount}</Text>
          )}
        </View>

        {/* Category Picker */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            Category *
          </Text>
          {errors.categoryId && (
            <Text style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{errors.categoryId}</Text>
          )}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {incomeCategories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => { setCategoryId(cat.id); setErrors(e => ({ ...e, categoryId: null })); }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 12,
                  backgroundColor: categoryId === cat.id ? cat.color + '20' : cardBg,
                  borderWidth: 1.5,
                  borderColor: categoryId === cat.id ? cat.color : borderColor,
                  gap: 6,
                }}
                activeOpacity={0.7}
              >
                <Ionicons name={cat.icon} size={16} color={cat.color} />
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: categoryId === cat.id ? '700' : '500',
                    color: categoryId === cat.id ? cat.color : textSecondary,
                  }}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            Date *
          </Text>
          <TextInput
            value={date}
            onChangeText={(text) => { setDate(text); setErrors(e => ({ ...e, date: null })); }}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
            style={{
              backgroundColor: inputBg,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: textPrimary,
              borderWidth: 1.5,
              borderColor: errors.date ? '#EF4444' : borderColor,
            }}
          />
          {errors.date && (
            <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.date}</Text>
          )}
        </View>

        {/* Notes Input */}
        <View style={{ marginBottom: 28 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            Notes (optional)
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Add any notes..."
            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
            multiline
            numberOfLines={3}
            style={{
              backgroundColor: inputBg,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: textPrimary,
              borderWidth: 1.5,
              borderColor: borderColor,
              minHeight: 80,
              textAlignVertical: 'top',
            }}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? '#94A3B8' : '#10B981',
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            marginBottom: 20,
            shadowColor: '#10B981',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isSubmitting ? 0 : 0.3,
            shadowRadius: 8,
            elevation: isSubmitting ? 0 : 6,
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
            {isSubmitting ? 'Saving...' : 'Save Income'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddIncomeScreen;
