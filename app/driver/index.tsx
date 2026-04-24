import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { ordersService } from '@/services/orders';
import type { Order } from '@/types';
import { driversService } from '@/services/drivers';
import { SkeletonCard } from '@/components/Skeleton';

export default function DriverHome() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(true);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [driverStats, setDriverStats] = useState<{ earnings: number; totalDeliveries: number; rating: number }>({
    earnings: 0,
    totalDeliveries: 0,
    rating: 0,
  });

  useEffect(() => {
    if (!isOnline) {
      setAvailableOrders([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = ordersService.subscribeAvailableOrdersForDriver((rows) => {
      setAvailableOrders(rows);
      setLoading(false);
    });
    return () => unsub();
  }, [isOnline]);

  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const profile = await driversService.getDriverProfile(user.id);
        if (profile) {
          setDriverStats({
            earnings: profile.earnings || 0,
            totalDeliveries: profile.totalDeliveries || 0,
            rating: profile.rating || 0,
          });
        }
      } catch (e) {
        console.warn('Driver stats load failed:', e);
      }
    })();
  }, [user?.id]);

  const toggleOnline = () => {
    setIsOnline(!isOnline);
  };

  const acceptOrder = async (orderId: string) => {
    try {
      await ordersService.acceptOrder(orderId, user!.id);
      setActiveOrder(orderId);
    } catch (error) {
      console.error('Erreur accept order:', error);
    }
  };

  const orders = availableOrders;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Bonjour {user?.name || 'Livreur'}!</Text>
            <Text style={styles.subtitle}>
              {isOnline ? 'Vous êtes en ligne' : 'Vous êtes hors ligne'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.onlineBtn, { backgroundColor: isOnline ? Colors.green[500] : Colors.gray[400] }]}
            onPress={toggleOnline}
          >
            <Icon name="Power" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{driverStats.earnings.toLocaleString()}</Text>
            <Text style={styles.statLabel}>FCFA &apos;aujourd&apos;hui</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{driverStats.totalDeliveries}</Text>
            <Text style={styles.statLabel}>Livraisons</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{driverStats.rating ? driverStats.rating.toFixed(1) : '0.0'}</Text>
            <Text style={styles.statLabel}>Note</Text>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeOrder ? (
          <View style={[styles.activeOrderCard, { backgroundColor: Colors.blue[500] }]}>
            <Text style={styles.activeOrderTitle}>Livraison en cours</Text>
            <View style={styles.orderProgress}>
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: Colors.green[500] }]}>
                  <Icon name="Check" size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Acceptée</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: Colors.systemGray[500] }]}>
                  <Icon name="Package" size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Récupération</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: colors.textMuted }]}>
                  <Icon name="Navigation" size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Livraison</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.navigateBtn}
              onPress={() => router.push('/driver/map')}
            >
              <Icon name="Navigation" size={20} color={Colors.blue[500]} />
              <Text style={styles.navigateText}>Naviguer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Commandes disponibles
            </Text>

            {isOnline ? (
              loading ? (
                <View style={{ gap: 12 }}>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </View>
              ) : orders.length ? (
                orders.map((order: Order) => (
                <View
                  key={order.id}
                  style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={styles.orderHeader}>
                    <Text style={[styles.orderId, { color: colors.text }]}>{order.id}</Text>
                    <Text style={[styles.orderAmount, { color: Colors.blue[500] }]}>
                      {order.total.toLocaleString()} FCFA
                    </Text>
                  </View>

                  <View style={styles.orderRoute}>
                    <View style={styles.routePoint}>
                      <View style={[styles.dot, { backgroundColor: Colors.systemGray[500] }]} />
                      <Text style={[styles.routeText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {order.pickupAddress?.street || 'Pickup'}
                      </Text>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routePoint}>
                      <View style={[styles.dot, { backgroundColor: Colors.green[500] }]} />
                      <Text style={[styles.routeText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {order.deliveryAddress?.street || 'Delivery'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderMeta}>
                    <View style={styles.metaItem}>
                      <Icon name="MapPin" size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {(order as any).distance || 'N/A'} km
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Icon name="Package" size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {order.items.length} articles
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Icon name="Clock" size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        ~15 min
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderActions}>
                    <TouchableOpacity style={[styles.declineBtn]} onPress={() => console.log('Refuse', order.id)}>
                      <Text style={styles.declineText}>Refuser</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.acceptBtn, { backgroundColor: Colors.blue[500] }]}
                      onPress={() => acceptOrder(order.id)}
                    >
                      <Text style={styles.acceptText}>Accepter</Text>
                    </TouchableOpacity>
                  </View>
                </View>
                ))
              ) : (
                <Text style={{ color: colors.textMuted, marginTop: 8 }}>Aucune commande disponible.</Text>
              )
            ) : (
              <View style={styles.offlineMessage}>
                <Icon name="Power" size={48} color={colors.textMuted} />
                <Text style={[styles.offlineText, { color: colors.textSecondary }]}>
                  Activez le mode en ligne pour voir les commandes
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  onlineBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  activeOrderCard: {
    margin: 16,
    padding: 20,
    borderRadius: 20,
  },
  activeOrderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20,
  },
  orderProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  progressStep: {
    alignItems: 'center',
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepText: {
    fontSize: 11,
    color: '#FFFFFF',
  },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 8,
  },
  navigateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  navigateText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.blue[500],
  },
  orderCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  orderRoute: {
    marginBottom: 16,
  },
  routePoint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  routeText: {
    flex: 1,
    fontSize: 14,
  },
  routeLine: {
    width: 2,
    height: 24,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginLeft: 5,
    marginVertical: 4,
  },
  orderMeta: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
  },
  orderActions: {
    flexDirection: 'row',
    gap: 12,
  },
  declineBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
  },
  declineText: {
    color: '#EF4444',
    fontWeight: '600',
  },
  acceptBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  offlineMessage: {
    alignItems: 'center',
    paddingVertical: 64,
  },
  offlineText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 32,
  },
});
