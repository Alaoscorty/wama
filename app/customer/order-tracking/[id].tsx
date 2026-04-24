import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '@/hooks/useOrders';
import { ordersService } from '@/services/orders';
import { driversService } from '@/services/drivers';
import { usersApi } from '@/services/firestore';
import type { Driver, Order, OrderStatus, User } from '@/types';

const statusSteps: { status: OrderStatus; label: string; iconName: 'Package' | 'Check' | 'Clock' | 'Navigation' }[] = [
  { status: 'pending', label: 'Commande reçue', iconName: 'Package' },
  { status: 'confirmed', label: 'Confirmée', iconName: 'Check' },
  { status: 'preparing', label: 'En préparation', iconName: 'Clock' },
  { status: 'ready', label: 'Prête', iconName: 'Package' },
  { status: 'picked_up', label: 'Récupérée', iconName: 'Navigation' },
  { status: 'in_delivery', label: 'En livraison', iconName: 'Navigation' },
  { status: 'delivered', label: 'Livrée', iconName: 'Check' },
];

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = id || '';
  const router = useRouter();
  const { colors } = useTheme();
  const { data: order, isLoading } = useOrder(id);
  const [liveOrder, setLiveOrder] = useState<Order | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [driverUser, setDriverUser] = useState<User | null>(null);

  useEffect(() => {
    if (id) {
      const unsubscribe = ordersService.subscribeToOrder(id, (updatedOrder) => {
        setLiveOrder(updatedOrder);
      });
      return () => unsubscribe();
    }
  }, [id]);

  useEffect(() => {
    const currentOrder = liveOrder || order;
    if (!currentOrder?.driverId) {
      setDriver(null);
      setDriverUser(null);
      return;
    }

    const unsub = driversService.subscribeToDriver(currentOrder.driverId, setDriver);
    usersApi
      .getById(currentOrder.driverId)
      .then(setDriverUser)
      .catch((e) => console.warn('Load driver user failed:', e));
    return () => unsub();
  }, [liveOrder, order]);

  const currentOrder = liveOrder || order;
  const driverName = driverUser?.name || 'Livreur';
  const driverInitial = (driverName?.trim()?.[0] || 'L').toUpperCase();
  const driverRating = typeof driver?.rating === 'number' ? driver.rating : null;

  const getStatusIndex = (status: OrderStatus) => {
    return statusSteps.findIndex((step) => step.status === status);
  };

  const currentStatusIndex = currentOrder ? getStatusIndex(currentOrder.status) : -1;

  if (isLoading || !currentOrder) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Chargement...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Commande #{id.slice(-6)}</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {currentOrder.status === 'delivered' ? 'Livrée' : 'En cours'}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: Colors.blue[500] }]}>
          <Text style={styles.statusTitle}>
            {currentOrder.status === 'delivered'
              ? 'Commande livrée !'
              : currentOrder.status === 'in_delivery'
              ? 'Votre livreur arrive...'
              : 'Commande en préparation'}
          </Text>
          <Text style={styles.statusSubtitle}>
            {currentOrder.status === 'delivered'
              ? 'Bon appétit !'
              : 'Temps estimé: 15-20 min'}
          </Text>
        </View>

        {/* Progress Steps */}
        <View style={[styles.progressCard, { backgroundColor: colors.card }]}>
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStatusIndex;
            const isCurrent = index === currentStatusIndex;

            return (
              <View key={step.status} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View
                    style={[
                      styles.stepIcon,
                      {
                        backgroundColor: isCompleted
                          ? Colors.green[500]
                          : colors.input,
                      },
                    ]}
                  >
                    <Icon
                      name={step.iconName}
                      size={18}
                      color={isCompleted ? '#FFFFFF' : colors.textMuted}
                    />
                  </View>
                  {index < statusSteps.length - 1 && (
                    <View
                      style={[
                        styles.stepLine,
                        {
                          backgroundColor:
                            index < currentStatusIndex
                              ? Colors.green[500]
                              : colors.border,
                        },
                      ]}
                    />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text
                    style={[
                      styles.stepLabel,
                      {
                        color: isCompleted ? colors.text : colors.textMuted,
                        fontWeight: isCurrent ? '700' : '500',
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                  {isCurrent && (
                    <Text style={[styles.stepTime, { color: colors.textSecondary }]}>
                      En cours...
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Driver Info */}
        {currentOrder.driverId && currentOrder.status !== 'delivered' && (
          <View style={[styles.driverCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Votre livreur
            </Text>
            <View style={styles.driverInfo}>
              <View style={[styles.driverAvatar, { backgroundColor: Colors.blue[100] }]}>
                <Text style={[styles.driverInitial, { color: Colors.blue[500] }]}>
                  {driverInitial}
                </Text>
              </View>
              <View style={styles.driverDetails}>
                <Text style={[styles.driverName, { color: colors.text }]}>
                  {driverName}
                </Text>
                <View style={styles.driverRating}>
                  <Icon name="Star" size={14} color={Colors.systemGray[500]} />
                  <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                    {driverRating?.toFixed(1) || '—'}
                  </Text>
                </View>
              </View>
              <View style={styles.driverActions}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}
                >
                  <Icon name="Phone" size={20} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: Colors.blue[500] }]}
                  onPress={() => router.push(`/customer/chat/${orderId}`)}
                >
                  <Icon name="MessageCircle" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Order Details */}
        <View style={[styles.detailsCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Détails de la commande
          </Text>
          {currentOrder.items.map((item) => (
            <View key={item.id} style={styles.orderItem}>
              <Text style={[styles.itemQuantity, { color: colors.textMuted }]}>
                {item.quantity}x
              </Text>
              <Text style={[styles.itemName, { color: colors.text }]}>
                {item.product.name}
              </Text>
              <Text style={[styles.itemPrice, { color: colors.text }]}>
                {(item.product.price * item.quantity).toLocaleString()} FCFA
              </Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: Colors.blue[500] }]}>
              {currentOrder.total.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={[styles.addressCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Adresse de livraison
          </Text>
          <View style={styles.addressRow}>
            <Icon name="MapPin" size={20} color={Colors.blue[500]} />
            <Text style={[styles.addressText, { color: colors.textSecondary }]}>
              {currentOrder.deliveryAddress.street},{' '}
              {currentOrder.deliveryAddress.city}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Rate Order Button */}
      {currentOrder.status === 'delivered' && (
        <View style={[styles.footer, { backgroundColor: colors.card }]}>
          <TouchableOpacity
            style={[styles.rateBtn, { backgroundColor: Colors.systemGray[500] }]}
          >
            <Icon name="Star" size={20} color={Colors.blue[500]} />
            <Text style={[styles.rateText, { color: Colors.blue[500] }]}>
              Noter la commande
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  statusCard: {
    margin: 16,
    padding: 24,
    borderRadius: 20,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  progressCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  stepRow: {
    flexDirection: 'row',
  },
  stepLeft: {
    alignItems: 'center',
    width: 40,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  stepContent: {
    flex: 1,
    paddingLeft: 12,
    paddingBottom: 24,
  },
  stepLabel: {
    fontSize: 15,
  },
  stepTime: {
    fontSize: 13,
    marginTop: 4,
  },
  driverCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  driverInitial: {
    fontSize: 24,
    fontWeight: '700',
  },
  driverDetails: {
    flex: 1,
    marginLeft: 12,
  },
  driverName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  driverRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 14,
  },
  driverActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  orderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemQuantity: {
    width: 32,
    fontSize: 14,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  addressCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 24,
    padding: 20,
    borderRadius: 16,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  rateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  rateText: {
    fontSize: 16,
    fontWeight: '700',
  },
});
