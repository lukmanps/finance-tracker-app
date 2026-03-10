import { create } from 'zustand';
import * as categoryService from '../database/categoryService';

/**
 * Zustand store for category management.
 * Holds global category lists and provides CRUD actions.
 */
const useCategoryStore = create((set, get) => ({
  // State
  categories: [],
  expenseCategories: [],
  incomeCategories: [],
  isLoading: false,
  error: null,

  // Actions
  fetchCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const all = await categoryService.getCategories();
      set({
        categories: all,
        expenseCategories: all.filter(c => c.type === 'expense'),
        incomeCategories: all.filter(c => c.type === 'income'),
        isLoading: false,
      });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  addCategory: async (data) => {
    try {
      await categoryService.createCategory(data);
      await get().fetchCategories();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateCategory: async (id, data) => {
    try {
      await categoryService.updateCategory(id, data);
      await get().fetchCategories();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteCategory: async (id) => {
    try {
      await categoryService.deleteCategory(id);
      await get().fetchCategories();
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useCategoryStore;
