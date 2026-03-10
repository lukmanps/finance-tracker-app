import { create } from 'zustand';
import * as expenseService from '../database/expenseService';
import { getCurrentMonthRange } from '../utils/formatters';

/**
 * Zustand store for expense management.
 */
const useExpenseStore = create((set, get) => ({
  // State
  expenses: [],
  totalExpenses: 0,
  isLoading: false,
  error: null,
  filters: {
    startDate: null,
    endDate: null,
    categoryId: null,
    search: '',
    sortBy: 'date',
    sortOrder: 'DESC',
  },

  // Actions
  fetchExpenses: async (customFilters = null) => {
    set({ isLoading: true, error: null });
    try {
      const filters = customFilters || get().filters;
      const expenses = await expenseService.getExpenses(filters);
      set({ expenses, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchMonthlyTotal: async () => {
    try {
      const { start, end } = getCurrentMonthRange();
      const total = await expenseService.getTotalExpenses(start, end);
      set({ totalExpenses: total });
    } catch (error) {
      set({ error: error.message });
    }
  },

  addExpense: async (data) => {
    try {
      await expenseService.createExpense(data);
      await get().fetchExpenses();
      await get().fetchMonthlyTotal();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateExpense: async (id, data) => {
    try {
      await expenseService.updateExpense(id, data);
      await get().fetchExpenses();
      await get().fetchMonthlyTotal();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteExpense: async (id) => {
    try {
      await expenseService.deleteExpense(id);
      await get().fetchExpenses();
      await get().fetchMonthlyTotal();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  clearFilters: () => {
    set({
      filters: {
        startDate: null,
        endDate: null,
        categoryId: null,
        search: '',
        sortBy: 'date',
        sortOrder: 'DESC',
      },
    });
  },

  clearError: () => set({ error: null }),
}));

export default useExpenseStore;
