import React, { useEffect, useMemo, useState } from 'react';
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
// import { useRouter } from 'expo-router';
import type { Order, OrderStatus } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { ordersService } from '@/services/orders';

const orderStatuses: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'pending', label: 'Nouveau' },
  { key: 'preparing', label: 'En prépation' },
  { key: 'ready', label: 'Prêt' },
];

const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending': return Colors.systemGray[500];
    case 'preparing': return Colors.blue[500];
    case 'ready': return Colors.green[500];
    default: return Colors.gray[400];
  }
};

export default function MerchantOrders() {
  // const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [activeStatus, setActiveStatus] = useState<OrderStatus | 'all'>('all');
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!user?.id) return;
    const storeId = user.storeId || user.id;
    const unsubscribe = ordersService.subscribeMerchantOrders(storeId, setOrders);
    return unsubscribe;
  }, [user?.id, user?.storeId]);

  const filteredOrders = useMemo(() => {
    return activeStatus === 'all' ? orders : orders.filter((o) => o.status === activeStatus);
  }, [activeStatus, orders]);

  const accept = async (orderId: string) => {
    try {
      await ordersService.updateOrderStatus(orderId, 'preparing');
    } catch (e) {
      console.warn('Merchant accept order failed:', e);
    }
  };

  const reject = async (orderId: string) => {
    try {
      await ordersService.updateOrderStatus(orderId, 'cancelled');
    } catch (e) {
      console.warn('Merchant reject order failed:', e);
    }
  };

  const markReady = async (orderId: string) => {
    try {
      await ordersService.updateOrderStatus(orderId, 'ready');
    } catch (e) {
      console.warn('Merchant mark ready failed:', e);
    }
  };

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
          <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]} onPress={() => reject(item.id)}>
            <Icon name="X" size={18} color="#EF4444" />
            <Text style={styles.rejectText}>Refuser</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.acceptBtn]} onPress={() => accept(item.id)}>
            <Icon name="Check" size={18} color="#FFFFFF" />
            <Text style={styles.acceptText}>Accepter</Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status === 'preparing' && (
        <TouchableOpacity style={[styles.readyBtn, { backgroundColor: Colors.green[500] }]} onPress={() => markReady(item.id)}>
          <Icon name="Package" size={18} color="#FFFFFF" />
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
    backgroundColor: Colors.blue[500],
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
