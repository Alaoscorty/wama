import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function AdminProfile() {
  const { colors } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Icon name="User" size={50} color={colors.primary} />
        <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'Admin'}</Text>
        <Text style={{ color: colors.textSecondary }} >{user?.email || user?.phone}</Text>
      </View>

      <TouchableOpacity style={styles.item} onPress={() => router.push('/admin/settings')}>
        <Icon name="Edit2" size={20} />
        <Text>Paramètres</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.item} onPress={handleLogout}>
        <Icon name="LogOut" size={20} />
        <Text>Déconnexion</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', marginTop: 40, marginBottom: 40 },
  name: { fontSize: 20, fontWeight: '700', marginTop: 10 },
  item: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    marginHorizontal: 20,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: '#eee',
  },
});