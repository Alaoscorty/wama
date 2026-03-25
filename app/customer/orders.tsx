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
import { Package, Clock, MapPin, ChevronRight, Truck } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Order, OrderStatus } from '@/types';

const orderStatuses: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'pending', label: 'En attente' },
  { key: 'confirmed', label: 'Confirmée' },
  { key: 'in_delivery', label: 'En livraison' },
  { key: 'delivered', label: 'Livrée' },
];

const mockOrders: Order[] = [
  {
    id: 'ORD001',
    customerId: 'c1',
    storeId: '1',
    driverId: 'd1',
    type: 'classic',
    status: 'in_delivery',
    items: [],
    subtotal: 8500,
    deliveryFee: 500,
    serviceFee: 500,
    discount: 0,
    total: 9500,
    paymentMethod: 'mobile_money',
    paymentStatus: 'paid',
    deliveryAddress: {
      id: 'a1',
      label: 'Maison',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'ORD002',
    customerId: 'c1',
    storeId: '2',
    type: 'classic',
    status: 'delivered',
    items: [],
    subtotal: 15000,
    deliveryFee: 1000,
    serviceFee: 800,
    discount: 1000,
    total: 15800,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'paid',
    deliveryAddress: {
      id: 'a1',
      label: 'Maison',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
];

const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending':
      return Colors.yellow[500];
    case 'confirmed':
    case 'preparing':
    case 'ready':
      return Colors.wine[400];
    case 'picked_up':
    case 'in_delivery':
      return Colors.wine[500];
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

  const filteredOrders = activeStatus === 'all'
    ? mockOrders
    : mockOrders.filter((order) => order.status === activeStatus);

  const renderOrderCard = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/order/${item.id}`)}
    >
      <View style={styles.orderHeader}>
        <View style={styles.orderIdContainer}>
          <Package size={16} color={colors.textMuted} />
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
          <Clock size={14} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]}>
            {item.createdAt.toLocaleDateString('fr-FR')}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MapPin size={14} color={colors.textMuted} />
          <Text style={[styles.detailText, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.deliveryAddress.street}
          </Text>
        </View>
      </View>

      <View style={styles.orderFooter}>
        <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>Total</Text>
        <Text style={[styles.totalAmount, { color: Colors.wine[500] }]}>
          {item.total.toLocaleString()} FCFA
        </Text>
        <ChevronRight size={20} color={colors.textMuted} />
      </View>

      {(item.status === 'in_delivery' || item.status === 'picked_up') && (
        <TouchableOpacity
          style={[styles.trackButton, { backgroundColor: Colors.wine[500] }]}
          onPress={() => router.push(`/customer/track/${item.id}`)}
        >
          <Truck size={16} color="#FFFFFF" />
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
                backgroundColor: activeStatus === status.key ? Colors.wine[500] : colors.card,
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
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Package size={64} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Aucune commande
            </Text>
          </View>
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
