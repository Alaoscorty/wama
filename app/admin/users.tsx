import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { usersApi } from '@/services/firestore';
import type { User } from '@/types';

interface UserWithActions extends User {
  actions: boolean;
}

export default function Users() {
  const { colors } = useTheme();
  const [users, setUsers] = useState<UserWithActions[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'merchant' | 'driver' | 'admin'>('all');

  useEffect(() => {
    const unsubscribe = usersApi.realTime((userList: User[]) => {
      const usersWithActions: UserWithActions[] = userList.map(u => ({ ...u, actions: false }));
      setUsers(usersWithActions);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredUsers = users.filter(u => roleFilter === 'all' || u.role === roleFilter);

  const renderItem = ({ item }: { item: UserWithActions }) => (
    <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.userInfo}>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.role, { color: getRoleColor(item.role) }]}>{getRoleLabel(item.role)}</Text>
        <Text style={{ color: colors.textSecondary }}>{item.email} • {item.phone}</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity onPress={() => Alert.alert('Bloquer', `Bloquer ${item.name} ?`, [{ text: 'Confirmer', style: 'destructive', onPress: () => blockUser(item.id) }])} style={styles.blockBtn}>
          <Icon name="Lock" size={20} color="#EF4444" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => Alert.alert('Détails', `Détails ${item.name}`)}>
          <Icon name="Eye" size={20} color={colors.primary || Colors.blue[500]} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const blockUser = (id: string) => {
    void usersApi.update(id, { banned: true } as any).then(() => {
      Alert.alert('Bloqué', 'Utilisateur bloqué avec succès');
    }).catch((e) => {
      console.warn('Block user failed:', e);
      Alert.alert('Erreur', 'Blocage impossible');
    });
  };

  const getRoleLabel = (role: User['role']) => {
    switch (role) {
      case 'customer': return 'Client';
      case 'merchant': return 'Commerçant';
      case 'driver': return 'Livreur';
      case 'admin': return 'Admin';
      default: return role;
    }
  };

  const getRoleColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return Colors.blue[500];
      case 'merchant': return Colors.green[500];
      case 'driver': return Colors.orange[500];
      case 'customer': return Colors.gray[500];
      default: return Colors.gray[500];
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary || Colors.blue[500]} style={styles.loading} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.filterRow}>
        <TouchableOpacity style={[styles.filterBtn, roleFilter === 'all' && styles.activeFilter]} onPress={() => setRoleFilter('all')}>
          <Text style={styles.filterText}>Tous</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, roleFilter === 'customer' && styles.activeFilter]} onPress={() => setRoleFilter('customer')}>
          <Text style={styles.filterText}>Clients</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, roleFilter === 'merchant' && styles.activeFilter]} onPress={() => setRoleFilter('merchant')}>
          <Text style={styles.filterText}>Commerçants</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, roleFilter === 'driver' && styles.activeFilter]} onPress={() => setRoleFilter('driver')}>
          <Text style={styles.filterText}>Livreurs</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.filterBtn, roleFilter === 'admin' && styles.activeFilter]} onPress={() => setRoleFilter('admin')}>
          <Text style={styles.filterText}>Admins</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={filteredUsers}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterRow: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    flexWrap: 'wrap',
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
    activeFilter: {
      backgroundColor: Colors.blue[500],
      borderColor: Colors.blue[500],
    },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  item: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 12, 
    borderWidth: 1, 
    marginBottom: 12 
  },
  userInfo: {
    flex: 1,
  },
  name: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  role: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  actions: { 
    flexDirection: 'row', 
    gap: 12,
    alignItems: 'center',
  },
  blockBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  detailsBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(59,130,246,0.1)',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
});

