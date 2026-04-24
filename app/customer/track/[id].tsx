import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ordersService } from '@/services/orders';
import { driversService } from '@/services/drivers';
import { usersApi } from '@/services/firestore';
import type { Driver, Order, User } from '@/types';

export default function TrackOrderScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const orderId = id || '';
  const { colors } = useTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [driver, setDriver] = useState<Driver | null>(null);
  const [driverUser, setDriverUser] = useState<User | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let unsubOrder: (() => void) | undefined;
    let unsubDriver: (() => void) | undefined;

    (async () => {
      setIsLoading(true);
      const initial = await ordersService.getOrderById(orderId);
      setOrder(initial);
      setIsLoading(false);

      unsubOrder = ordersService.subscribeToOrder(orderId, (o) => {
        setOrder(o);
      });
    })().catch((e) => {
      console.warn('Track load order failed:', e);
      setIsLoading(false);
    });

    return () => {
      unsubOrder?.();
      unsubDriver?.();
    };
  }, [orderId]);

  useEffect(() => {
    if (!order?.driverId) {
      setDriver(null);
      setDriverUser(null);
      return;
    }

    const unsub = driversService.subscribeToDriver(order.driverId, setDriver);
    usersApi
      .getById(order.driverId)
      .then(setDriverUser)
      .catch((e) => console.warn('Load driver user failed:', e));
    return () => unsub();
  }, [order?.driverId]);

  const driverName = driverUser?.name || 'Livreur';
  const driverInitial = (driverName?.trim()?.[0] || 'L').toUpperCase();
  const driverRating = typeof driver?.rating === 'number' ? driver.rating : null;
  const driverDeliveries = typeof driver?.totalDeliveries === 'number' ? driver.totalDeliveries : null;
  const driverLocationText = driver?.currentLocation
    ? `Lat ${driver.currentLocation.latitude.toFixed(5)}, Lng ${driver.currentLocation.longitude.toFixed(5)}`
    : 'Position indisponible';

  if (isLoading || !order) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue[500]} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Suivi de livraison</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.mapPlaceholder}>
        <View style={styles.mapBackground}>
          <View style={styles.routeLine} />
          <View style={[styles.marker, styles.pickupMarker]}>
            <Icon name="MapPin" size={24} color={Colors.yellow[500]} />
          </View>
          <View style={[styles.marker, styles.driverMarker]}>
            <Icon name="Navigation" size={24} color={Colors.blue[500]} />
          </View>
          <View style={[styles.marker, styles.deliveryMarker]}>
            <Icon name="MapPin" size={24} color={Colors.green[500]} />
          </View>
        </View>

        <View style={[styles.etaCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.etaHeader}>
            <Icon name="Clock" size={20} color={Colors.blue[500]} />
            <Text style={[styles.etaTitle, { color: colors.text }]}>
              Arrivée estimée
            </Text>
          </View>
          <Text style={[styles.etaTime, { color: Colors.blue[500] }]}>
            12 min
          </Text>
          <Text style={[styles.etaAddress, { color: colors.textSecondary }]}>
            {driverLocationText}
          </Text>
        </View>
      </View>

      <View style={[styles.driverCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.driverInfo}>
          <View style={[styles.driverAvatar, { backgroundColor: Colors.blue[100] }]}>
            <Text style={styles.driverInitial}>{driverInitial}</Text>
          </View>
          <View style={styles.driverDetails}>
            <Text style={[styles.driverName, { color: colors.text }]}>
              {driverName}
            </Text>
            <View style={styles.ratingRow}>
              <Text style={[styles.driverRating, { color: colors.textSecondary }]}>
                ⭐ {driverRating?.toFixed(1) || '—'}
                {driverDeliveries != null ? ` (${driverDeliveries} livraisons)` : ''}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.vehicleInfo}>
          <Text style={[styles.vehicleText, { color: colors.textSecondary }]}>
            🛵 Moto • AB-123-CI
          </Text>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.blue[500] }]}>
            <Icon name="Phone" size={20} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Appeler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}
            onPress={() => router.push(`/customer/chat/${orderId}`)}
          >
            <Icon name="MessageCircle" size={20} color="#FFFFFF" />
            <Text style={styles.actionBtnText}>Message</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.statusCard, { backgroundColor: Colors.blue[500] }]}>
        <Text style={styles.statusTitle}>Votre livreur est en route</Text>
        <Text style={styles.statusSubtitle}>
          Restez disponible pour récupérer votre commande
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: Colors.blue[500],
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  mapPlaceholder: {
    flex: 1,
    position: 'relative',
  },
  mapBackground: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    position: 'relative',
  },
  routeLine: {
    position: 'absolute',
    top: '30%',
    left: '20%',
    right: '20%',
    height: 4,
    backgroundColor: Colors.blue[500],
    transform: [{ rotate: '-15deg' }],
    borderRadius: 2,
  },
  marker: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  pickupMarker: {
    top: '25%',
    left: '15%',
  },
  driverMarker: {
    top: '40%',
    left: '50%',
    marginLeft: -20,
  },
  deliveryMarker: {
    bottom: '30%',
    right: '15%',
  },
  etaCard: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  etaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  etaTitle: {
    fontSize: 14,
  },
  etaTime: {
    fontSize: 28,
    fontWeight: '700',
  },
  etaAddress: {
    fontSize: 13,
    marginTop: 4,
  },
  driverCard: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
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
    color: Colors.blue[500],
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverRating: {
    fontSize: 13,
  },
  vehicleInfo: {
    marginBottom: 16,
  },
  vehicleText: {
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statusCard: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  statusSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
});
