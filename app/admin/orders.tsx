import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme/colors';
import { adminService } from '@/services/admin';
import type { Order } from '@/types';
import { OrderStatusBadge } from '@/components/OrderStatusBadge';
import { SkeletonCard } from '@/components/Skeleton';

export default function AdminOrders() {
  const { colors } = useTheme();
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'delivered'>('all');

  useEffect(() => {
    setLoading(true);
    const unsub = adminService.subscribeAllOrders((rows) => {
      setAllOrders(rows);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const orders = useMemo(() => {
    if (filter === 'all') return allOrders;
    return allOrders.filter((o) => o.status === filter);
  }, [allOrders, filter]);

  const handleCancelOrder = (orderId: string) => {
    Alert.alert(
      'Annuler commande',
      'Cette action est irréversible. Confirmer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.updateOrderStatus(orderId, 'cancelled');
              setOrders(orders.map(order => 
                order.id === orderId 
                  ? { ...order, status: 'cancelled' }
                  : order
              ));
            } catch (error) {
              Alert.alert('Erreur', "Impossible d'annuler la commande");
            }
          },
        },
      ]
    );
  };

  const handleRefund = (orderId: string) => {
    Alert.alert(
      'Remboursement',
      'Effectuer un remboursement complet ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Rembourser',
          onPress: async () => {
            try {
              await adminService.refundOrder(orderId);
              Alert.alert('Remboursement', 'Remboursement effectué');
            } catch (e) {
              Alert.alert('Erreur', 'Remboursement impossible');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Order }) => (
    <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.itemInfo}>
        <Text style={[styles.id, { color: colors.text }]}>#{item.id}</Text>
        <Text style={[styles.customer, { color: colors.text }]}>{(item as any).customerName || 'Client'}</Text>
        <Text style={[styles.details, { color: colors.textSecondary }]}>
          {item.total.toLocaleString()} FCFA • {new Date(item.createdAt).toLocaleDateString('fr-FR')}
        </Text>
        <OrderStatusBadge status={item.status} />
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.viewButton, { backgroundColor: colors.primary }]}
          onPress={() => Alert.alert('Détails', `Voir détails commande ${item.id}`)}
        >
          <Text style={styles.actionText}>Voir</Text>
        </TouchableOpacity>
        {item.status === 'pending' && (
          <TouchableOpacity
            style={[styles.confirmButton, { backgroundColor: Colors.green[500] }]}
            onPress={() => adminService.updateOrderStatus(item.id, 'confirmed')}
          >
            <Text style={styles.actionText}>Valider</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={[styles.cancelButton, { backgroundColor: '#EF4444' }]}
          onPress={() => handleCancelOrder(item.id)}
        >
          <Text style={styles.actionText}>Annuler</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.refundButton, { backgroundColor: Colors.yellow[500] }]}
          onPress={() => handleRefund(item.id)}
        >
          <Text style={[styles.actionText, { color: colors.text }]}>Remb.</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Toutes les commandes</Text>
        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'all' && { backgroundColor: colors.primary }]}
            onPress={() => setFilter('all')}
          >
            <Text style={styles.filterText}>Toutes</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'pending' && { backgroundColor: colors.primary }]}
            onPress={() => setFilter('pending')}
          >
            <Text style={styles.filterText}>En attente</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterButton, filter === 'delivered' && { backgroundColor: colors.primary }]}
            onPress={() => setFilter('delivered')}
          >
            <Text style={styles.filterText}>Livré</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      {loading ? (
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={{ color: colors.textMuted }}>Aucune commande</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    flexWrap: 'wrap',
  },
  title: { fontSize: 20, fontWeight: '700' },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  filterText: { fontSize: 12, fontWeight: '500' },
  list: { padding: 16 },
  item: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 16, 
    borderWidth: 1, 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  itemInfo: { flex: 1 },
  id: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  customer: { fontSize: 16, fontWeight: '700' },
  details: { fontSize: 14, marginBottom: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  viewButton: { padding: 10, borderRadius: 10 },
  confirmButton: { padding: 10, borderRadius: 10 },
  cancelButton: { padding: 10, borderRadius: 10 },
  refundButton: { padding: 10, borderRadius: 10 },
  actionText: { fontSize: 12, fontWeight: '600', color: '#FFF' },
});

