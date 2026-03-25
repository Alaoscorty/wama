import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Power,
  Package,
  Clock,
  MapPin,
  Navigation,
  Check,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';

const mockOrders = [
  {
    id: 'ORD001',
    store: 'Chez Mama',
    pickupAddress: 'Rue des Jardins, Abidjan',
    deliveryAddress: 'Boulevard de la République, Abidjan',
    amount: 2500,
    distance: '2.5 km',
    items: 2,
  },
  {
    id: 'ORD002',
    store: 'Fashion Hub',
    pickupAddress: 'Centre Commercial, Abidjan',
    deliveryAddress: 'Cocody, Abidjan',
    amount: 3200,
    distance: '4.2 km',
    items: 1,
  },
];

export default function DriverHome() {
  const router = useRouter();
  const { colors } = useTheme();
  const [isOnline, setIsOnline] = useState(true);
  const [activeOrder, setActiveOrder] = useState<string | null>(null);

  const toggleOnline = () => {
    setIsOnline(!isOnline);
  };

  const acceptOrder = (orderId: string) => {
    setActiveOrder(orderId);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: Colors.wine[500] }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Bonjour Koffi!</Text>
            <Text style={styles.subtitle}>
              {isOnline ? 'Vous êtes en ligne' : 'Vous êtes hors ligne'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.onlineBtn, { backgroundColor: isOnline ? Colors.green[500] : Colors.gray[400] }]}
            onPress={toggleOnline}
          >
            <Power size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>12,500</Text>
            <Text style={styles.statLabel}>FCFA aujourd'hui</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>8</Text>
            <Text style={styles.statLabel}>Livraisons</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>4.9</Text>
            <Text style={styles.statLabel}>Note</Text>
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {activeOrder ? (
          <View style={[styles.activeOrderCard, { backgroundColor: Colors.wine[500] }]}>
            <Text style={styles.activeOrderTitle}>Livraison en cours</Text>
            <View style={styles.orderProgress}>
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: Colors.green[500] }]}>
                  <Check size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Acceptée</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: Colors.yellow[500] }]}>
                  <Package size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Récupération</Text>
              </View>
              <View style={styles.progressLine} />
              <View style={styles.progressStep}>
                <View style={[styles.stepDot, { backgroundColor: colors.textMuted }]}>
                  <Navigation size={14} color="#FFFFFF" />
                </View>
                <Text style={styles.stepText}>Livraison</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.navigateBtn}
              onPress={() => router.push('/driver/map')}
            >
              <Navigation size={20} color={Colors.wine[500]} />
              <Text style={styles.navigateText}>Naviguer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Commandes disponibles
            </Text>

            {isOnline ? (
              mockOrders.map((order) => (
                <View
                  key={order.id}
                  style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={styles.orderHeader}>
                    <Text style={[styles.orderId, { color: colors.text }]}>{order.id}</Text>
                    <Text style={[styles.orderAmount, { color: Colors.wine[500] }]}>
                      {order.amount.toLocaleString()} FCFA
                    </Text>
                  </View>

                  <View style={styles.orderRoute}>
                    <View style={styles.routePoint}>
                      <View style={[styles.dot, { backgroundColor: Colors.yellow[500] }]} />
                      <Text style={[styles.routeText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {order.pickupAddress}
                      </Text>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routePoint}>
                      <View style={[styles.dot, { backgroundColor: Colors.green[500] }]} />
                      <Text style={[styles.routeText, { color: colors.textSecondary }]} numberOfLines={1}>
                        {order.deliveryAddress}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderMeta}>
                    <View style={styles.metaItem}>
                      <MapPin size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {order.distance}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Package size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        {order.items} article{order.items > 1 ? 's' : ''}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Clock size={14} color={colors.textMuted} />
                      <Text style={[styles.metaText, { color: colors.textSecondary }]}>
                        ~15 min
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderActions}>
                    <TouchableOpacity style={[styles.declineBtn]}>
                      <Text style={styles.declineText}>Refuser</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.acceptBtn, { backgroundColor: Colors.wine[500] }]}
                      onPress={() => acceptOrder(order.id)}
                    >
                      <Text style={styles.acceptText}>Accepter</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.offlineMessage}>
                <Power size={48} color={colors.textMuted} />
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
    color: Colors.wine[500],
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
