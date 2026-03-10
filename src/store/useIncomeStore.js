import { create } from 'zustand';
import * as incomeService from '../database/incomeService';
import { getCurrentMonthRange } from '../utils/formatters';

/**
 * Zustand store for income management.
 */
const useIncomeStore = create((set, get) => ({
  // State
  incomes: [],
  totalIncome: 0,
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
  fetchIncomes: async (customFilters = null) => {
    set({ isLoading: true, error: null });
    try {
      const filters = customFilters || get().filters;
      const incomes = await incomeService.getIncomes(filters);
      set({ incomes, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchMonthlyTotal: async () => {
    try {
      const { start, end } = getCurrentMonthRange();
      const total = await incomeService.getTotalIncome(start, end);
      set({ totalIncome: total });
    } catch (error) {
      set({ error: error.message });
    }
  },

  addIncome: async (data) => {
    try {
      await incomeService.createIncome(data);
      await get().fetchIncomes();
      await get().fetchMonthlyTotal();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateIncome: async (id, data) => {
    try {
      await incomeService.updateIncome(id, data);
      await get().fetchIncomes();
      await get().fetchMonthlyTotal();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteIncome: async (id) => {
    try {
      await incomeService.deleteIncome(id);
      await get().fetchIncomes();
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

export default useIncomeStore;
