# ExpenseTracker

ExpenseTracker is a comprehensive, production-ready mobile application built to help users manage their personal finances effectively, track expenses and incomes, analyze spending habits, and securely sync financial data from Gmail.

## 🚀 Features

*   **Dashboard & Analytics**: Get a clear overview of your financial health with interactive pie charts and bar graphs that visualize your expenses and income over time.
*   **Transaction Management**: Easily add, edit, and delete both income and expense records.
*   **Category Customization**: Organize your transactions with fully customizable categories, distinct icons, and color coding.
*   **Reminders & Push Notifications**: Never miss a bill payment again! Set up "Remind to Pay" notifications that trigger local push alerts on your device.
*   **Gmail Income Sync**: Seamlessly integrate your Google account via OAuth to automatically scan recent emails for income receipts and salary deposits, injecting them directly into your tracker.
*   **Data Export**: Export your complete transaction history to a CSV file for backup or use in desktop spreadsheet software.
*   **Offline First**: Built with an embedded SQLite database, your data is securely stored locally on your device.
*   **Modern UI/UX**: Designed with NativeWind (Tailwind CSS) for a sleek, responsive, and beautiful interface that supports both Light and Dark modes.

## 🛠 Tech Stack

*   **Framework**: [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/)
*   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
*   **Navigation**: [React Navigation (v7)](https://reactnavigation.org/)
*   **Styling**: [NativeWind (Tailwind CSS v3/4)](https://www.nativewind.dev/)
*   **Database**: `expo-sqlite` (Local SQLite Database)
*   **Authentication & Sync**: `expo-auth-session`, `expo-web-browser` (Google OAuth)
*   **Notifications**: `expo-notifications`, `expo-device`
*   **Charts**: `react-native-chart-kit`

## 📦 Installation & Setup

1.  **Clone the Repository**
    ```bash
    git clone https://github.com/lukmanps/finance-tracker-app.git
    cd "expense tracking app"
    ```

2.  **Install Dependencies**
    Ensure you have Node.js and npm installed, then run:
    ```bash
    npm install
    ```

3.  **Start the Expo Development Server**
    ```bash
    npm start
    ```
    This will open the Expo Metro Bundler in your terminal. You can press `i` to open the iOS simulator, `a` for the Android emulator, or scan the QR code with the Expo Go app on your physical device.

## ⚙️ Configuration (Gmail API)

To fully utilize the **Fetch Gmail Income** feature in a production or standalone build, you need to set up Google OAuth Client IDs:

1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project and enable the **Gmail API**.
3.  Navigate to **APIs & Services > Credentials** and configure the OAuth consent screen. Add the `https://www.googleapis.com/auth/gmail.readonly` scope.
4.  Create OAuth 2.0 Client IDs for your required platforms (Web application, iOS, Android).
5.  Open `src/services/gmailService.js` and replace the placeholder `GOOGLE_CLIENT_IDS` with your actual client IDs:
    ```javascript
    const GOOGLE_CLIENT_IDS = {
      expoClientId: 'YOUR_EXPO_CLIENT_ID.apps.googleusercontent.com',
      iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
      androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
      webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    };
    ```

## 📂 Project Structure

*   `src/database/`: SQLite database initialization and CRUD service functions (Expenses, Income, Categories, Reminders).
*   `src/hooks/`: Custom React hooks (e.g., database initialization).
*   `src/navigation/`: App routing via React Navigation (Stacks and Bottom Tabs).
*   `src/screens/`: All UI screens (Dashboard, Transactions, Settings, Analytics, etc.).
*   `src/services/`: External integrations like Gmail OAuth and syncing logic.
*   `src/store/`: Zustand global state slices.
*   `src/utils/`: Helper functions, parsers, and constants.

## 📄 License

This project is licensed under the MIT License.
