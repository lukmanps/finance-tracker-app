import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Dimensions,
  useColorScheme,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart, LineChart, BarChart } from 'react-native-chart-kit';
import useAnalyticsStore from '../store/useAnalyticsStore';
import { formatCurrency } from '../utils/formatters';
import { CHART_COLORS } from '../utils/constants';

const screenWidth = Dimensions.get('window').width - 32;

/**
 * Analytics screen with three chart types:
 * 1. Expense by Category (Pie)
 * 2. Monthly Spending (Line)
 * 3. Income vs Expense (Bar)
 */
const AnalyticsScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
    categoryData,
    monthlyExpenses,
    monthlyIncome,
    totalExpense,
    totalIncome,
    isLoading,
    fetchAnalytics,
  } = useAnalyticsStore();

  useFocusEffect(
    useCallback(() => {
      fetchAnalytics();
    }, [])
  );

  // Colors
  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const chartConfig = {
    backgroundColor: cardBg,
    backgroundGradientFrom: cardBg,
    backgroundGradientTo: cardBg,
    decimalPlaces: 0,
    color: (opacity = 1) => isDark ? `rgba(99, 102, 241, ${opacity})` : `rgba(99, 102, 241, ${opacity})`,
    labelColor: () => textSecondary,
    propsForDots: {
      r: '5',
      strokeWidth: '2',
      stroke: '#6366F1',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: isDark ? '#334155' : '#E2E8F0',
      strokeWidth: 1,
    },
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: bgColor }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  // Pie chart data
  const pieData = categoryData.map((item, index) => ({
    name: item.name,
    total: item.total,
    color: item.color || CHART_COLORS[index % CHART_COLORS.length],
    legendFontColor: textSecondary,
    legendFontSize: 12,
  }));

  // Line chart data
  const lineData = {
    labels: monthlyExpenses.map(m => m.label),
    datasets: [
      {
        data: monthlyExpenses.length > 0
          ? monthlyExpenses.map(m => m.total || 0)
          : [0],
        color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  // Bar chart data
  const barData = {
    labels: monthlyExpenses.map(m => m.label),
    datasets: [
      {
        data: monthlyIncome.length > 0
          ? monthlyIncome.map(m => m.total || 0)
          : [0],
        color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
      },
      {
        data: monthlyExpenses.length > 0
          ? monthlyExpenses.map(m => m.total || 0)
          : [0],
        color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
      },
    ],
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: bgColor }}
      showsVerticalScrollIndicator={false}
    >
      {/* Summary Cards */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, paddingTop: 16, gap: 12 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: '#10B981',
            borderRadius: 16,
            padding: 16,
            shadowColor: '#10B981',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
          }}
        >
          <Text style={{ color: '#D1FAE5', fontSize: 12, fontWeight: '500' }}>Total Income</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 4 }}>
            {formatCurrency(totalIncome)}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            backgroundColor: '#EF4444',
            borderRadius: 16,
            padding: 16,
            shadowColor: '#EF4444',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
          }}
        >
          <Text style={{ color: '#FEE2E2', fontSize: 12, fontWeight: '500' }}>Total Expense</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: '800', marginTop: 4 }}>
            {formatCurrency(totalExpense)}
          </Text>
        </View>
      </View>

      {/* Pie Chart — Expense by Category */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 20,
          backgroundColor: cardBg,
          borderRadius: 20,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.06,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: textPrimary, marginBottom: 16 }}>
          Expense by Category
        </Text>
        {pieData.length > 0 ? (
          <PieChart
            data={pieData}
            width={screenWidth - 40}
            height={200}
            chartConfig={chartConfig}
            accessor="total"
            backgroundColor="transparent"
            paddingLeft="0"
            absolute
          />
        ) : (
          <Text style={{ color: textSecondary, textAlign: 'center', paddingVertical: 40 }}>
            No expense data for this month
          </Text>
        )}
      </View>

      {/* Line Chart — Monthly Spending */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 16,
          backgroundColor: cardBg,
          borderRadius: 20,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.06,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: textPrimary, marginBottom: 16 }}>
          Monthly Spending
        </Text>
        {monthlyExpenses.length > 0 ? (
          <LineChart
            data={lineData}
            width={screenWidth - 40}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={{ borderRadius: 16 }}
            withInnerLines={true}
            withOuterLines={false}
          />
        ) : (
          <Text style={{ color: textSecondary, textAlign: 'center', paddingVertical: 40 }}>
            No data yet
          </Text>
        )}
      </View>

      {/* Bar Chart — Income vs Expense */}
      <View
        style={{
          marginHorizontal: 16,
          marginTop: 16,
          marginBottom: 24,
          backgroundColor: cardBg,
          borderRadius: 20,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.06,
          shadowRadius: 8,
          elevation: 3,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: textPrimary, marginBottom: 4 }}>
          Income vs Expense
        </Text>
        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#10B981' }} />
            <Text style={{ fontSize: 11, color: textSecondary }}>Income</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#EF4444' }} />
            <Text style={{ fontSize: 11, color: textSecondary }}>Expense</Text>
          </View>
        </View>
        {monthlyExpenses.length > 0 ? (
          <BarChart
            data={{
              labels: monthlyExpenses.map(m => m.label),
              datasets: [{
                data: monthlyExpenses.map((m, i) => {
                  const inc = monthlyIncome[i]?.total || 0;
                  const exp = m.total || 0;
                  return Math.max(inc, exp, 0);
                }),
              }],
            }}
            width={screenWidth - 40}
            height={220}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
            }}
            style={{ borderRadius: 16 }}
            withInnerLines={true}
            showBarTops={false}
            fromZero
          />
        ) : (
          <Text style={{ color: textSecondary, textAlign: 'center', paddingVertical: 40 }}>
            No data yet
          </Text>
        )}
      </View>
    </ScrollView>
  );
};

export default AnalyticsScreen;
