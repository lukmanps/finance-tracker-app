import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Configure behavior when notifications are received while app is grouped/foregrounded.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Request permission for notifications.
 * Best called on app startup or before a feature is used.
 */
export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366F1',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return null;
    }
    
    // We only need local notifications, so we don't strictly *need* an Expo push token,
    // but requesting permissions is identical for local/remote.
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}

/**
 * Schedule a local reminder notification.
 * @param {string} title - E.g. "Rent is Due today!"
 * @param {string} body - E.g. "Amount: $1200"
 * @param {Date} date - Exact Date object when to trigger.
 * @returns {Promise<string>} - Returns the notification ID.
 */
export async function scheduleReminderNotification(title, body, date) {
  // Determine an appropriate trigger time, e.g., 9:00 AM on the due date.
  // For simplicity here, we trigger it at the provided `date` 
  // (which you can manipulate from the UI to be 9AM of the selected date).
  
  if (date.getTime() <= Date.now()) {
    // Cannot schedule in the past
    return null;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: {
      date,
    },
  });

  return notificationId;
}

/**
 * Cancel a specific scheduled notification.
 * @param {string} notificationId 
 */
export async function cancelReminderNotification(notificationId) {
  if (notificationId) {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }
}
