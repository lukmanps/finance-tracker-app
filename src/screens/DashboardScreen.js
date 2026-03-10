import React, { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import useExpenseStore from '../store/useExpenseStore';
import useIncomeStore from '../store/useIncomeStore';
import useCategoryStore from '../store/useCategoryStore';
import useReminderStore from '../store/useReminderStore';
import { formatCurrency, getRelativeTime, getCurrentMonthRange } from '../utils/formatters';

const DashboardScreen = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const { expenses, totalExpenses, fetchExpenses, fetchMonthlyTotal } = useExpenseStore();
  const { totalIncome, fetchMonthlyTotal: fetchIncomeTotal } = useIncomeStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { upcomingCount, fetchReminders } = useReminderStore();

  const loadData = useCallback(async () => {
    await Promise.all([
      fetchCategories(),
      fetchExpenses({ sortBy: 'date', sortOrder: 'DESC', limit: 5 }),
      fetchMonthlyTotal(),
      fetchIncomeTotal(),
      fetchReminders(),
    ]);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const balance = totalIncome - totalExpenses;

  // New Theme Colors overriding default light/dark for the exact UI requested
  const theme = {
    bg: '#0A0F0B',
    card: '#D4F65B',
    cardText: '#101608',
    cardSub: '#7B943A',
    btnBg: '#212B16',
    btnIcon: '#C3F345',
    sectionBg: '#131C11',
    textMain: '#F2F6F0',
    textSub: '#879581',
    greenPos: '#C3F345',
    redNeg: '#E15252'
  };

  const renderTransaction = ({ item }) => (
    <TouchableOpacity
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
      }}
      activeOpacity={0.7}
      key={item.id}
      onPress={() => navigation.navigate('TransactionsTab')}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 18,
          backgroundColor: theme.sectionBg,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 16,
        }}
      >
        <Ionicons
          name="arrow-up-outline"
          size={24}
          color={theme.btnIcon}
          style={{ transform: [{ rotate: '45deg' }] }}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.textMain }}>
          {item.title}
        </Text>
        <Text style={{ fontSize: 13, color: theme.textSub, marginTop: 4 }}>
          {item.category_name} · {getRelativeTime(item.date)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: theme.redNeg }}>
          -{formatCurrency(item.amount)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.card} />}
        contentContainerStyle={{ paddingBottom: 60 }}
        bounces={false}
      >
        {/* TOP LIME GREEN CARD */}
        <View style={{ zIndex: 10 }}>
          <View
            style={{
              backgroundColor: theme.card,
              borderBottomLeftRadius: 50,
              borderBottomRightRadius: 50,
              paddingTop: 25,
              paddingBottom: 40,
              paddingHorizontal: 28,
            }}
          >
            {/* Header / Title */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: theme.cardText, fontSize: 15, fontWeight: '600' }}>
                Total Balance
              </Text>
              <Ionicons name="ellipsis-horizontal" size={24} color={theme.cardText} />
            </View>

            {/* Balance amount */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
              <Text style={{ color: theme.cardText, fontSize: 46, fontWeight: '800', letterSpacing: -1 }}>
                {formatCurrency(balance)}
              </Text>
              <View style={{ backgroundColor: 'rgba(0,0,0,0.06)', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 16, marginLeft: 16 }}>
                <Ionicons name="eye" size={20} color={theme.cardText} />
              </View>
            </View>

            {/* Quick Actions (Send, Request, Payment, Withdraw) */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, paddingHorizontal: 8 }}>
              {/* Send (Expense) */}
              <TouchableOpacity onPress={() => navigation.navigate('AddExpense')} style={{ alignItems: 'center' }}>
                <View style={{ backgroundColor: theme.btnBg, width: 68, height: 68, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="arrow-up-outline" size={28} color={theme.btnIcon} style={{ transform: [{ rotate: '45deg' }] }} />
                </View>
                <Text style={{ marginTop: 12, color: theme.cardText, fontSize: 14, fontWeight: '700' }}>Expense</Text>
              </TouchableOpacity>

              {/* Request (Income) */}
              <TouchableOpacity onPress={() => navigation.navigate('AddIncome')} style={{ alignItems: 'center' }}>
                <View style={{ backgroundColor: theme.btnBg, width: 68, height: 68, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="arrow-down-outline" size={28} color={theme.btnIcon} style={{ transform: [{ rotate: '45deg' }] }} />
                </View>
                <Text style={{ marginTop: 12, color: theme.cardText, fontSize: 14, fontWeight: '700' }}>Income</Text>
              </TouchableOpacity>

              {/* Payment (Bills/Reminders) */}
              <TouchableOpacity onPress={() => navigation.navigate('Reminders')} style={{ alignItems: 'center' }}>
                <View style={{ backgroundColor: theme.btnBg, width: 68, height: 68, borderRadius: 24, justifyContent: 'center', alignItems: 'center' }}>
                  <Ionicons name="scan-outline" size={28} color={theme.btnIcon} />
                  {upcomingCount > 0 && (
                    <View style={{ position: 'absolute', top: -6, right: -6, backgroundColor: theme.redNeg, borderRadius: 12, width: 24, height: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: theme.card }}>
                      <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>{upcomingCount}</Text>
                    </View>
                  )}
                </View>
                <Text style={{ marginTop: 12, color: theme.cardText, fontSize: 14, fontWeight: '700' }}>Bills</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Categories (Like Favourite Contacts) */}
        <View style={{ marginTop: 32, paddingLeft: 24 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingRight: 24, alignItems: 'center' }}>
            <Text style={{ color: theme.textMain, fontSize: 17, fontWeight: '700' }}>Categories</Text>
            <TouchableOpacity onPress={() => navigation.navigate('SettingsTab')}>
              <View style={{ borderWidth: 1, borderColor: '#394B2E', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}>
                <Text style={{ color: theme.textMain, fontSize: 12, fontWeight: '600' }}>View all ›</Text>
              </View >
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 24, paddingRight: 24, gap: 16 }}>
            {/* Add New Category Button */}
            {/* <TouchableOpacity
              onPress={() => navigation.navigate('SettingsTab')}
              style={{
                width: 64,
                height: 72,
                borderRadius: 20,
                borderWidth: 2,
                borderColor: '#394B2E',
                borderStyle: 'dashed',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Ionicons name="add" size={26} color={theme.textSub} />
            </TouchableOpacity> */}

            {/* Categories Links */}
            {categories.slice(0, 5).map((cat, idx) => (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.8}
                style={{
                  backgroundColor: theme.sectionBg,
                  borderRadius: 24,
                  paddingRight: 20,
                  paddingLeft: 6,
                  flexDirection: 'row',
                  alignItems: 'center',
                  height: 72,
                  borderWidth: 1,
                  borderColor: '#1C2618',
                }}
              >
                <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: cat.color + '20', justifyContent: 'center', alignItems: 'center', marginRight: 12 }}>
                  {/* Fake a contact avatar by using the category icon or a placeholder */}
                  <Ionicons name={cat.icon} size={28} color={cat.color} />
                </View>
                <View style={{ justifyContent: 'center' }}>
                  <Text style={{ color: theme.textMain, fontSize: 15, fontWeight: '700' }}>{cat.name}</Text>
                  <Text style={{ color: theme.textSub, fontSize: 12, marginTop: 2 }}>{cat.type === 'expense' ? 'Outbound' : 'Inbound'}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Transactions List */}
        <View style={{ marginTop: 8, paddingHorizontal: 24, marginBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={{ color: theme.textMain, fontSize: 17, fontWeight: '700' }}>Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate('TransactionsTab')}>
              <View style={{ borderWidth: 1, borderColor: '#394B2E', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 }}>
                <Text style={{ color: theme.textMain, fontSize: 12, fontWeight: '600' }}>View all ›</Text>
              </View>
            </TouchableOpacity>
          </View>

          <Text style={{ color: theme.textSub, fontSize: 13, marginBottom: 16, fontWeight: '600' }}>Today</Text>

          {expenses.length === 0 ? (
            <View style={{ paddingVertical: 20, alignItems: 'center' }}>
              <Text style={{ color: theme.textSub }}>No transactions yet.</Text>
            </View>
          ) : (
            <View style={{ gap: 4 }}>
              {expenses.slice(0, 5).map((item) => renderTransaction({ item }))}
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
};

export default DashboardScreen;
