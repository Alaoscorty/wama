import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { ordersApi } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Order, OrderStatus } from '@/types';
import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';
import { ordersService } from '@/services/orders';

const orderStatuses: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'pending', label: 'En attente' },
  { key: 'confirmed', label: 'Confirmée' },
  { key: 'in_delivery', label: 'En livraison' },
  { key: 'delivered', label: 'Livrée' },
];



const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending':
      return Colors.systemGray[500];
    case 'confirmed':
    case 'preparing':
    case 'ready':
      return Colors.blue[400];
    case 'picked_up':
    case 'in_delivery':
      return Colors.blue[500];
    case 'delivered':
      return Colors.green[500];
    case 'cancelled':
      return '#EF4444';
    default:
      return Colors.gray[400];
  }
};

const getStatusLabel = (status: OrderStatus): string => {
  const labels: Record<OrderStatus, string> = {
    pending: 'En attente',
    confirmed: 'Confirmée',
    preparing: 'En préparation',
    ready: 'Prête',
    picked_up: 'Récupérée',
    in_delivery: 'En livraison',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };
  return labels[status];
};

export default function OrdersScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [activeStatus, setActiveStatus] = useState<OrderStatus | 'all'>('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  const filteredOrders = activeStatus === 'all'
    ? orders
    : orders.filter((order) => order.status === activeStatus);

  useEffect(() => {
    if (!user?.id) return;
    setLoading(true);
    const unsubscribe = ordersService.subscribeCustomerOrders(user.id, (rows) => {
      setOrders(rows);
      setLoading(false);
    });
    return unsubscribe;
  }, [user?.id]);

  const renderOrderCard = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/order/${item.id}`)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderIdContainer}>
          <Icon name="Package" size={16} color={colors.textMuted} />
          <Text style={[styles.orderId, { color: colors.text }]}>{item.id}</Text>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(item.status)}20` },
          ]}
        >
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>

      <View style={styles.orderDetails}>
        <View style={styles.detailRow}>
          <Icon name="Clock" size={14} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            {item.createdAt.toLocaleDateString('fr-FR')}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Icon name="MapPin" size={14} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.deliveryAddress.street}
          </Text>
        </View>
      </View>

      <View style={styles.orderFooter}>
        <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
        <Text style={[styles.totalAmount, { color: Colors.blue[500] }]}>
          {item.total.toLocaleString()} FCFA
        </Text>
        <Icon name="ChevronRight" size={20} color={colors.textMuted} />
      </View>

      {(item.status === 'in_delivery' || item.status === 'picked_up') && (
        <TouchableOpacity
          style={[styles.trackButton, { backgroundColor: Colors.blue[500] }]}
          onPress={() => router.push(`/customer/track/${item.id}`)}
        >
          <Icon name="Truck" size={16} color="#FFFFFF" />
          <Text style={styles.trackButtonText}>Suivre la livraison</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mes commandes</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
      >
        {orderStatuses.map((status) => (
          <TouchableOpacity
            key={status.key}
            style={[
              styles.filterChip,
              {
                backgroundColor: activeStatus === status.key ? Colors.blue[500] : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setActiveStatus(status.key)}
          >
            <Text
              style={[
                styles.filterText,
                { color: activeStatus === status.key ? '#FFFFFF' : colors.text },
              ]}
            >
              {status.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filteredOrders}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.ordersList}
        refreshing={loading}
        onRefresh={() => {
          if (user?.id) {
            setLoading(true);
            ordersApi.getByCustomer(user.id).then(setOrders).finally(() => setLoading(false));
          }
        }}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Icon name="Package" size={64} color={colors.textMuted} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                Aucune commande
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  ordersList: {
    padding: 16,
    gap: 12,
  },
  orderCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
  },
  orderFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  totalLabel: {
    fontSize: 14,
    marginRight: 8,
  },
  totalAmount: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
});
