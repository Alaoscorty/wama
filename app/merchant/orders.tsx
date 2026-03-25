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
import { Check, X, Package } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Order, OrderStatus } from '@/types';

const orderStatuses: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'pending', label: 'Nouveau' },
  { key: 'preparing', label: 'En prépa' },
  { key: 'ready', label: 'Prêt' },
];

const mockOrders: Order[] = [
  {
    id: 'ORD001',
    customerId: 'c1',
    type: 'classic',
    status: 'pending',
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
    customerId: 'c2',
    type: 'classic',
    status: 'preparing',
    items: [],
    subtotal: 12000,
    deliveryFee: 800,
    serviceFee: 600,
    discount: 0,
    total: 13400,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'pending',
    deliveryAddress: {
      id: 'a2',
      label: 'Bureau',
      street: 'Boulevard de la République',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.36,
      longitude: -4.008,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending': return Colors.yellow[500];
    case 'preparing': return Colors.wine[500];
    case 'ready': return Colors.green[500];
    default: return Colors.gray[400];
  }
};

export default function MerchantOrders() {
  const _router = useRouter();
  const { colors } = useTheme();
  const [activeStatus, setActiveStatus] = useState<OrderStatus | 'all'>('all');

  const filteredOrders = activeStatus === 'all'
    ? mockOrders
    : mockOrders.filter((order) => order.status === activeStatus);

  const renderOrder = ({ item }: { item: Order }) => (
    <View style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={[styles.orderId, { color: colors.text }]}>{item.id}</Text>
          <Text style={[styles.orderTime, { color: colors.textSecondary }]}>
            Il y a {Math.floor(Math.random() * 30)} min
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(item.status)}20` }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status === 'pending' ? 'Nouveau' : item.status === 'preparing' ? 'En prépa' : 'Prêt'}
          </Text>
        </View>
      </View>

      <View style={styles.orderItems}>
        <Text style={[styles.itemsText, { color: colors.textSecondary }]}>
          3 articles • {item.total.toLocaleString()} FCFA
        </Text>
      </View>

      {item.status === 'pending' && (
        <View style={styles.orderActions}>
          <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]}>
            <X size={18} color="#EF4444" />
            <Text style={styles.rejectText}>Refuser</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.acceptBtn]}>
            <Check size={18} color="#FFFFFF" />
            <Text style={styles.acceptText}>Accepter</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === 'preparing' && (
        <TouchableOpacity style={[styles.readyBtn, { backgroundColor: Colors.green[500] }]}>
          <Package size={18} color="#FFFFFF" />
          <Text style={styles.readyText}>Marquer prêt</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Commandes</Text>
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
        renderItem={renderOrder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.ordersList}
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
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  orderTime: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderItems: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
    marginBottom: 12,
  },
  itemsText: {
    fontSize: 14,
  },
  orderActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  rejectBtn: {
    backgroundColor: '#FEE2E2',
  },
  rejectText: {
    color: '#EF4444',
    fontWeight: '600',
  },
  acceptBtn: {
    backgroundColor: Colors.wine[500],
  },
  acceptText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  readyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  readyText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});
