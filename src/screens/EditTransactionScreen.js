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
import useExpenseStore from '../store/useExpenseStore';
import useIncomeStore from '../store/useIncomeStore';
import useCategoryStore from '../store/useCategoryStore';
import { validateTransaction } from '../utils/validators';

/**
 * Edit Transaction screen — edits both expenses and income.
 * Receives the transaction via route params.
 */
const EditTransactionScreen = ({ navigation, route }) => {
  const { transaction } = route.params;
  const isExpense = transaction.type === 'expense';

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { updateExpense, deleteExpense } = useExpenseStore();
  const { updateIncome, deleteIncome } = useIncomeStore();
  const { expenseCategories, incomeCategories, fetchCategories } = useCategoryStore();

  const categories = isExpense ? expenseCategories : incomeCategories;

  const [title, setTitle] = useState(isExpense ? transaction.title : transaction.source);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [categoryId, setCategoryId] = useState(transaction.category_id);
  const [date, setDate] = useState(transaction.date);
  const [notes, setNotes] = useState(transaction.notes || '');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleSave = async () => {
    const validationErrors = validateTransaction({ title, amount, categoryId, date });
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isExpense) {
        await updateExpense(transaction.id, {
          title: title.trim(),
          amount: parseFloat(amount),
          categoryId,
          date,
          notes: notes.trim(),
        });
      } else {
        await updateIncome(transaction.id, {
          source: title.trim(),
          amount: parseFloat(amount),
          categoryId,
          date,
          notes: notes.trim(),
        });
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update transaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (isExpense) {
                await deleteExpense(transaction.id);
              } else {
                await deleteIncome(transaction.id);
              }
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete transaction.');
            }
          },
        },
      ]
    );
  };

  // Colors
  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const inputBg = isDark ? '#0F172A' : '#F8FAFC';
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const accentColor = isExpense ? '#EF4444' : '#10B981';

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
        {/* Type Badge */}
        <View
          style={{
            alignSelf: 'flex-start',
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 8,
            backgroundColor: accentColor + '18',
            marginBottom: 20,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: '700', color: accentColor, textTransform: 'uppercase' }}>
            {isExpense ? '✏️ Edit Expense' : '✏️ Edit Income'}
          </Text>
        </View>

        {/* Title / Source Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>
            {isExpense ? 'Title' : 'Source'} *
          </Text>
          <TextInput
            value={title}
            onChangeText={(t) => { setTitle(t); setErrors(e => ({ ...e, title: null })); }}
            style={{
              backgroundColor: inputBg,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 14,
              fontSize: 15,
              color: textPrimary,
              borderWidth: 1.5,
              borderColor: errors.title ? '#EF4444' : borderColor,
            }}
          />
          {errors.title && <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.title}</Text>}
        </View>

        {/* Amount Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Amount *</Text>
          <TextInput
            value={amount}
            onChangeText={(t) => { setAmount(t); setErrors(e => ({ ...e, amount: null })); }}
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
          {errors.amount && <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.amount}</Text>}
        </View>

        {/* Category Picker */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Category *</Text>
          {errors.categoryId && <Text style={{ color: '#EF4444', fontSize: 12, marginBottom: 8 }}>{errors.categoryId}</Text>}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {categories.map((cat) => (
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
                <Text style={{ fontSize: 13, fontWeight: categoryId === cat.id ? '700' : '500', color: categoryId === cat.id ? cat.color : textSecondary }}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Date Input */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Date *</Text>
          <TextInput
            value={date}
            onChangeText={(t) => { setDate(t); setErrors(e => ({ ...e, date: null })); }}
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
          {errors.date && <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>{errors.date}</Text>}
        </View>

        {/* Notes */}
        <View style={{ marginBottom: 28 }}>
          <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Notes</Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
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

        {/* Save Button */}
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSubmitting}
          style={{
            backgroundColor: isSubmitting ? '#94A3B8' : accentColor,
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            marginBottom: 12,
          }}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark-circle" size={22} color="#FFFFFF" />
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
            {isSubmitting ? 'Saving...' : 'Update Transaction'}
          </Text>
        </TouchableOpacity>

        {/* Delete Button */}
        <TouchableOpacity
          onPress={handleDelete}
          style={{
            borderRadius: 16,
            paddingVertical: 16,
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'row',
            gap: 8,
            marginBottom: 20,
            borderWidth: 1.5,
            borderColor: '#EF4444',
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="trash" size={20} color="#EF4444" />
          <Text style={{ color: '#EF4444', fontSize: 15, fontWeight: '600' }}>
            Delete Transaction
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditTransactionScreen;
