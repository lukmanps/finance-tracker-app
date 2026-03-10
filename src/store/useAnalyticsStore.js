import { create } from 'zustand';
import * as expenseService from '../database/expenseService';
import * as incomeService from '../database/incomeService';
import { getLastNMonths, getCurrentMonthRange } from '../utils/formatters';

/**
 * Zustand store for analytics data.
 * Computes chart-ready data from the database.
 */
const useAnalyticsStore = create((set) => ({
  // State
  categoryData: [],         // Pie chart: expense by category
  monthlyExpenses: [],      // Line chart: monthly spending
  monthlyIncome: [],        // Bar chart: income by month
  totalExpense: 0,
  totalIncome: 0,
  isLoading: false,
  error: null,

  // Actions
  fetchAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      const { start, end } = getCurrentMonthRange();
      const months = getLastNMonths(6);

      // Run all queries in parallel for performance
      const [categoryData, monthlyExpenses, monthlyIncome, totalExpense, totalIncome] =
        await Promise.all([
          expenseService.getExpensesByCategory(start, end),
          expenseService.getMonthlyExpenses(months),
          incomeService.getMonthlyIncome(months),
          expenseService.getTotalExpenses(start, end),
          incomeService.getTotalIncome(start, end),
        ]);

      set({
        categoryData,
        monthlyExpenses,
        monthlyIncome,
        totalExpense,
        totalIncome,
        isLoading: false,
      });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAnalyticsStore;
