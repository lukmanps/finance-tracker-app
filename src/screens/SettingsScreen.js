import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Linking,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { getDatabase } from '../database/database';

/**
 * Settings screen with navigation to category manager,
 * data export, and app info.
 */
const SettingsScreen = ({ navigation }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';

  // Export transactions to CSV
  const handleExportCSV = async () => {
    try {
      const db = await getDatabase();
      const expenses = await db.getAllAsync(
        `SELECT e.id, e.title, e.amount, c.name as category, e.date, e.notes, 'expense' as type
         FROM expenses e LEFT JOIN categories c ON e.category_id = c.id
         ORDER BY e.date DESC`
      );
      const incomes = await db.getAllAsync(
        `SELECT i.id, i.source as title, i.amount, c.name as category, i.date, i.notes, 'income' as type
         FROM income i LEFT JOIN categories c ON i.category_id = c.id
         ORDER BY i.date DESC`
      );

      const all = [...expenses, ...incomes].sort((a, b) => new Date(b.date) - new Date(a.date));

      if (all.length === 0) {
        Alert.alert('No Data', 'There are no transactions to export.');
        return;
      }

      let csv = 'Type,Title,Amount,Category,Date,Notes\n';
      for (const t of all) {
        const notes = (t.notes || '').replace(/"/g, '""');
        csv += `"${t.type}","${t.title}","${t.amount}","${t.category || ''}","${t.date}","${notes}"\n`;
      }

      const fileUri = FileSystem.documentDirectory + 'transactions_export.csv';
      await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('Success', `File saved to ${fileUri}`);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  const menuSections = [
    {
      title: 'GENERAL',
      items: [
        {
          icon: 'grid-outline',
          label: 'Manage Categories',
          color: '#6366F1',
          onPress: () => navigation.navigate('CategoryManager'),
        },
        {
          icon: 'download-outline',
          label: 'Export to CSV',
          color: '#10B981',
          onPress: handleExportCSV,
        },
      ],
    },
    {
      title: 'ABOUT',
      items: [
        {
          icon: 'information-circle-outline',
          label: 'Version 1.0.0',
          color: '#94A3B8',
          onPress: () => { },
        },
      ],
    },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: bgColor }} showsVerticalScrollIndicator={false}>
      {/* App Header */}
      <View
        style={{
          alignItems: 'center',
          paddingVertical: 32,
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 22,
            backgroundColor: '#6366F1',
            justifyContent: 'center',
            alignItems: 'center',
            shadowColor: '#6366F1',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.3,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          <Ionicons name="wallet" size={36} color="#FFFFFF" />
        </View>
        <Text style={{ fontSize: 20, fontWeight: '800', color: textPrimary, marginTop: 16 }}>
          ExpenseTracker
        </Text>
        <Text style={{ fontSize: 13, color: textSecondary, marginTop: 4 }}>
          Your personal finance companion
        </Text>
      </View>

      {/* Menu Sections */}
      {menuSections.map((section) => (
        <View key={section.title} style={{ marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: textSecondary,
              paddingHorizontal: 16,
              marginBottom: 8,
              letterSpacing: 1,
            }}
          >
            {section.title}
          </Text>
          <View
            style={{
              marginHorizontal: 16,
              backgroundColor: cardBg,
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            {section.items.map((item, index) => (
              <TouchableOpacity
                key={item.label}
                onPress={item.onPress}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 16,
                  paddingHorizontal: 16,
                  borderBottomWidth: index < section.items.length - 1 ? 1 : 0,
                  borderBottomColor: borderColor,
                }}
                activeOpacity={0.7}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    backgroundColor: item.color + '18',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 14,
                  }}
                >
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={{ flex: 1, fontSize: 15, fontWeight: '500', color: textPrimary }}>
                  {item.label}
                </Text>
                <Ionicons name="chevron-forward" size={18} color={textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <View style={{ paddingBottom: 40 }} />
    </ScrollView>
  );
};

export default SettingsScreen;
