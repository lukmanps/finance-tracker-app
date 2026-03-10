import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import useExpenseStore from '../store/useExpenseStore';
import useIncomeStore from '../store/useIncomeStore';
import useCategoryStore from '../store/useCategoryStore';
import { formatCurrency, getRelativeTime } from '../utils/formatters';

/**
 * Unified Transactions screen showing both expenses and income,
 * with search, filter by type, and sort.
 */
const TransactionsScreen = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { expenses, fetchExpenses, deleteExpense } = useExpenseStore();
  const { incomes, fetchIncomes, deleteIncome } = useIncomeStore();
  const { expenseCategories, incomeCategories, fetchCategories } = useCategoryStore();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'expense' | 'income'
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'amount'

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
      fetchExpenses();
      fetchIncomes();
    }, [])
  );

  // Merge and tag transactions
  const allTransactions = useMemo(() => {
    const expenseList = expenses.map(e => ({ ...e, type: 'expense', displayTitle: e.title }));
    const incomeList = incomes.map(i => ({ ...i, type: 'income', displayTitle: i.source }));

    let merged = [...expenseList, ...incomeList];

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      merged = merged.filter(t => t.displayTitle.toLowerCase().includes(q));
    }

    // Type filter
    if (activeFilter !== 'all') {
      merged = merged.filter(t => t.type === activeFilter);
    }

    // Sort
    merged.sort((a, b) => {
      if (sortBy === 'amount') return b.amount - a.amount;
      return new Date(b.date) - new Date(a.date);
    });

    return merged;
  }, [expenses, incomes, search, activeFilter, sortBy]);

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Transaction',
      `Are you sure you want to delete "${item.displayTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (item.type === 'expense') {
                await deleteExpense(item.id);
              } else {
                await deleteIncome(item.id);
              }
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
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const inputBg = isDark ? '#1E293B' : '#FFFFFF';

  const renderTransaction = useCallback(({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('EditTransaction', { transaction: item })}
      onLongPress={() => handleDelete(item)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        backgroundColor: cardBg,
        marginHorizontal: 16,
        marginBottom: 8,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDark ? 0.2 : 0.04,
        shadowRadius: 4,
        elevation: 2,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: (item.category_color || '#6366F1') + '18',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 14,
        }}
      >
        <Ionicons
          name={item.category_icon || 'ellipse'}
          size={22}
          color={item.category_color || '#6366F1'}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: textPrimary }}>
          {item.displayTitle}
        </Text>
        <Text style={{ fontSize: 12, color: textSecondary, marginTop: 2 }}>
          {item.category_name} · {getRelativeTime(item.date)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text
          style={{
            fontSize: 15,
            fontWeight: '700',
            color: item.type === 'income' ? '#10B981' : '#EF4444',
          }}
        >
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <View
          style={{
            marginTop: 4,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 6,
            backgroundColor: item.type === 'income' ? '#10B98118' : '#EF444418',
          }}
        >
          <Text
            style={{
              fontSize: 10,
              fontWeight: '600',
              color: item.type === 'income' ? '#10B981' : '#EF4444',
              textTransform: 'uppercase',
            }}
          >
            {item.type}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  ), [isDark]);

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'expense', label: 'Expenses' },
    { key: 'income', label: 'Income' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      {/* Search Bar */}
      <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: inputBg,
            borderRadius: 14,
            paddingHorizontal: 14,
            borderWidth: 1,
            borderColor: borderColor,
          }}
        >
          <Ionicons name="search" size={18} color={textSecondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions..."
            placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
            style={{
              flex: 1,
              paddingVertical: 12,
              paddingHorizontal: 10,
              fontSize: 14,
              color: textPrimary,
            }}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Filter + Sort Row */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 16,
          paddingVertical: 8,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              onPress={() => setActiveFilter(f.key)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 10,
                backgroundColor: activeFilter === f.key ? '#6366F1' : (isDark ? '#1E293B' : '#E2E8F0'),
              }}
              activeOpacity={0.7}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: activeFilter === f.key ? '#FFFFFF' : textSecondary,
                }}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={() => setSortBy(sortBy === 'date' ? 'amount' : 'date')}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingHorizontal: 10,
            paddingVertical: 7,
            borderRadius: 10,
            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="swap-vertical" size={14} color={textSecondary} />
          <Text style={{ fontSize: 12, fontWeight: '600', color: textSecondary }}>
            {sortBy === 'date' ? 'Date' : 'Amount'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Transaction Count */}
      <Text
        style={{
          paddingHorizontal: 16,
          paddingBottom: 8,
          fontSize: 12,
          color: textSecondary,
          fontWeight: '500',
        }}
      >
        {allTransactions.length} transaction{allTransactions.length !== 1 ? 's' : ''}
      </Text>

      {/* Transaction List */}
      <FlatList
        data={allTransactions}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={renderTransaction}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Ionicons name="receipt-outline" size={64} color={textSecondary} />
            <Text style={{ color: textSecondary, marginTop: 16, fontSize: 16, fontWeight: '600' }}>
              No transactions yet
            </Text>
            <Text style={{ color: textSecondary, fontSize: 13, marginTop: 4 }}>
              Start by adding an expense or income
            </Text>
          </View>
        }
      />
    </View>
  );
};

export default TransactionsScreen;
