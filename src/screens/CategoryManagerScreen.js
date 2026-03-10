import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  useColorScheme,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import useCategoryStore from '../store/useCategoryStore';
import { validateCategory } from '../utils/validators';

const ICON_OPTIONS = [
  'fast-food', 'car', 'cart', 'game-controller', 'flash', 'medkit',
  'school', 'airplane', 'basket', 'briefcase', 'laptop', 'trending-up',
  'gift', 'home', 'fitness', 'musical-notes', 'paw', 'shirt',
  'cafe', 'wine', 'bus', 'bicycle', 'book', 'camera',
];

const COLOR_OPTIONS = [
  '#EF4444', '#F97316', '#EAB308', '#84CC16', '#10B981', '#14B8A6',
  '#06B6D4', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E',
];

/**
 * Category Manager screen — view, add, edit, delete categories.
 */
const CategoryManagerScreen = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { categories, fetchCategories, addCategory, updateCategory, deleteCategory } = useCategoryStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('fast-food');
  const [color, setColor] = useState('#6366F1');
  const [type, setType] = useState('expense');
  const [errors, setErrors] = useState({});

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
    }, [])
  );

  const openAddModal = () => {
    setEditingCategory(null);
    setName('');
    setIcon('fast-food');
    setColor('#6366F1');
    setType('expense');
    setErrors({});
    setModalVisible(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setName(cat.name);
    setIcon(cat.icon);
    setColor(cat.color);
    setType(cat.type);
    setErrors({});
    setModalVisible(true);
  };

  const handleSave = async () => {
    const validationErrors = validateCategory({ name, icon, color });
    if (validationErrors) {
      setErrors(validationErrors);
      return;
    }

    try {
      if (editingCategory) {
        await updateCategory(editingCategory.id, { name: name.trim(), icon, color });
      } else {
        await addCategory({ name: name.trim(), icon, color, type });
      }
      setModalVisible(false);
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to save category.');
    }
  };

  const handleDelete = (cat) => {
    Alert.alert(
      'Delete Category',
      `Delete "${cat.name}"? This will fail if any transactions use this category.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(cat.id);
            } catch (error) {
              Alert.alert('Error', error.message);
            }
          },
        },
      ]
    );
  };

  const bgColor = isDark ? '#0F172A' : '#F1F5F9';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const modalBg = isDark ? '#1E293B' : '#FFFFFF';

  const renderCategory = useCallback(({ item }) => (
    <TouchableOpacity
      onPress={() => openEditModal(item)}
      onLongPress={() => handleDelete(item)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        marginHorizontal: 16,
        marginBottom: 8,
        backgroundColor: cardBg,
        borderRadius: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDark ? 0.2 : 0.04,
        shadowRadius: 4,
        elevation: 2,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: item.color + '20',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 14,
        }}
      >
        <Ionicons name={item.icon} size={20} color={item.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 15, fontWeight: '600', color: textPrimary }}>{item.name}</Text>
        <Text style={{ fontSize: 11, color: textSecondary, marginTop: 2, textTransform: 'capitalize' }}>
          {item.type}
        </Text>
      </View>
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 10,
          backgroundColor: item.color,
          marginRight: 8,
        }}
      />
      <Ionicons name="chevron-forward" size={16} color={textSecondary} />
    </TouchableOpacity>
  ), [isDark]);

  return (
    <View style={{ flex: 1, backgroundColor: bgColor }}>
      <FlatList
        data={categories}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderCategory}
        contentContainerStyle={{ paddingTop: 12, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <Text style={{ paddingHorizontal: 16, paddingBottom: 8, fontSize: 12, color: textSecondary, fontWeight: '500' }}>
            {categories.length} categories · Tap to edit · Long press to delete
          </Text>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        onPress={openAddModal}
        style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          width: 56,
          height: 56,
          borderRadius: 18,
          backgroundColor: '#6366F1',
          justifyContent: 'center',
          alignItems: 'center',
          shadowColor: '#6366F1',
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 10,
        }}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}
        >
          <View
            style={{
              backgroundColor: modalBg,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              padding: 24,
              maxHeight: '85%',
            }}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: textPrimary }}>
                {editingCategory ? 'Edit Category' : 'New Category'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Name */}
            <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Name</Text>
            <TextInput
              value={name}
              onChangeText={(t) => { setName(t); setErrors(e => ({ ...e, name: null })); }}
              placeholder="Category name"
              placeholderTextColor={isDark ? '#475569' : '#94A3B8'}
              style={{
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                borderRadius: 14,
                paddingHorizontal: 16,
                paddingVertical: 12,
                fontSize: 15,
                color: textPrimary,
                borderWidth: 1.5,
                borderColor: errors.name ? '#EF4444' : borderColor,
                marginBottom: 16,
              }}
            />

            {/* Type (only for new) */}
            {!editingCategory && (
              <>
                <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Type</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
                  {['expense', 'income'].map((t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => setType(t)}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: 10,
                        backgroundColor: type === t ? (t === 'expense' ? '#EF4444' : '#10B981') : (isDark ? '#0F172A' : '#F1F5F9'),
                        alignItems: 'center',
                        borderWidth: 1.5,
                        borderColor: type === t ? (t === 'expense' ? '#EF4444' : '#10B981') : borderColor,
                      }}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '600',
                          color: type === t ? '#FFFFFF' : textSecondary,
                          textTransform: 'capitalize',
                        }}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* Icon Picker */}
            <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Icon</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {ICON_OPTIONS.map((ic) => (
                <TouchableOpacity
                  key={ic}
                  onPress={() => setIcon(ic)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: icon === ic ? color + '20' : (isDark ? '#0F172A' : '#F1F5F9'),
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: icon === ic ? 2 : 0,
                    borderColor: color,
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name={ic} size={20} color={icon === ic ? color : textSecondary} />
                </TouchableOpacity>
              ))}
            </View>

            {/* Color Picker */}
            <Text style={{ fontSize: 13, fontWeight: '600', color: textSecondary, marginBottom: 8 }}>Color</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24 }}>
              {COLOR_OPTIONS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setColor(c)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: c,
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderWidth: color === c ? 3 : 0,
                    borderColor: '#FFFFFF',
                    shadowColor: color === c ? c : 'transparent',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.4,
                    shadowRadius: 4,
                    elevation: color === c ? 4 : 0,
                  }}
                  activeOpacity={0.7}
                >
                  {color === c && <Ionicons name="checkmark" size={18} color="#FFFFFF" />}
                </TouchableOpacity>
              ))}
            </View>

            {/* Save Button */}
            <TouchableOpacity
              onPress={handleSave}
              style={{
                backgroundColor: '#6366F1',
                borderRadius: 16,
                paddingVertical: 16,
                alignItems: 'center',
              }}
              activeOpacity={0.85}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '700' }}>
                {editingCategory ? 'Update Category' : 'Create Category'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CategoryManagerScreen;
