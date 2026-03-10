import { create } from 'zustand';
import {
  addReminder,
  getReminders,
  markReminderAsPaid,
  deleteReminder,
} from '../database/reminderService';
import {
  scheduleReminderNotification,
  cancelReminderNotification,
} from '../utils/notifications';

const useReminderStore = create((set, get) => ({
  reminders: [],
  upcomingCount: 0,
  isLoading: false,
  error: null,

  fetchReminders: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await getReminders();
      const now = new Date();
      // Calculate upcoming unpaid count (due within the next 7 days, or overdue)
      const upcoming = data.filter(r => {
        if (r.is_paid) return false;
        const dueDate = new Date(r.due_date);
        const diffDays = (dueDate - now) / (1000 * 60 * 60 * 24);
        return diffDays <= 7;
      }).length;

      set({ 
        reminders: data, 
        upcomingCount: upcoming,
        isLoading: false 
      });
    } catch (err) {
      console.error('Failed to fetch reminders:', err);
      set({ error: err.message, isLoading: false });
    }
  },

  createReminder: async ({ title, amount, due_date }) => {
    try {
      // 1. Schedule a notification for 9:00 AM on the due date.
      // E.g., if due_date is "2026-03-12T00:00:00Z", set time to 9 AM local.
      const dateObj = new Date(due_date);
      dateObj.setHours(9, 0, 0, 0); // 9 AM
      
      // If 9 AM already passed today, schedule for the immediate future (or it just won't schedule).
      if (dateObj.getTime() <= Date.now()) {
          // just set it 1 minute from now for immediate testing
          dateObj.setTime(Date.now() + 60000); 
      }

      const notification_id = await scheduleReminderNotification(
        'Payment Reminder',
        `Your payment for "${title}" of $${amount} is due!`,
        dateObj
      );

      // 2. Save to DB
      await addReminder({
        title,
        amount,
        due_date,
        notification_id,
      });

      // 3. Refresh store
      await get().fetchReminders();
    } catch (err) {
      console.error('Failed to create reminder:', err);
      throw err;
    }
  },

  payReminder: async (id) => {
    try {
      const { reminders } = get();
      const reminder = reminders.find(r => r.id === id);
      
      if (reminder && reminder.notification_id) {
        // Cancel the future notification if paid early
        await cancelReminderNotification(reminder.notification_id);
      }

      await markReminderAsPaid(id);
      await get().fetchReminders();
    } catch (err) {
      console.error('Failed to pay reminder:', err);
      throw err;
    }
  },

  removeReminder: async (id) => {
    try {
      const { reminders } = get();
      const reminder = reminders.find(r => r.id === id);
      
      if (reminder && reminder.notification_id) {
        await cancelReminderNotification(reminder.notification_id);
      }

      await deleteReminder(id);
      await get().fetchReminders();
    } catch (err) {
      console.error('Failed to delete reminder:', err);
      throw err;
    }
  },
}));

export default useReminderStore;
