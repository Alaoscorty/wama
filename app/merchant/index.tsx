import React from 'react';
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
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';

const stats = [
{ label: `Ventes d'aujourd'hui`, value: '45,000', iconName: 'DollarSign' as const, change: '+12%', color: Colors.green[500] },
  { label: 'Commandes', value: '12', iconName: 'ShoppingBag' as const, change: '+5%', color: Colors.blue[500] },
  { label: 'Produits', value: '48', iconName: 'Package' as const, change: '0%', color: Colors.systemGray[500] },
  { label: 'Note moyenne', value: '4.8', iconName: 'Star' as const, change: '+0.2', color: Colors.green[500] },
];

const recentOrders = [
  { id: 'ORD001', customer: 'Jean Dupont', amount: 8500, status: 'pending', time: '5 min' },
  { id: 'ORD002', customer: 'Marie Koffi', amount: 12000, status: 'preparing', time: '15 min' },
  { id: 'ORD003', customer: 'Paul Yao', amount: 5500, status: 'ready', time: '30 min' },
];

export default function MerchantDashboard() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return Colors.systemGray[500];
      case 'preparing': return Colors.blue[500];
      case 'ready': return Colors.green[500];
      default: return Colors.gray[400];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'Nouveau';
      case 'preparing': return 'En prépa';
      case 'ready': return 'Prêt';
      default: return status;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
        <Text style={styles.greeting}>Bonjour, {user?.name || 'Marchand'}!</Text>
          <Text style={styles.subtitle}>Activité de votre boutique</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.statsGrid}>
            {stats.map((stat, index) => (
              <View
                key={index}
                style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                  <Icon name={stat.iconName!} size={20} color={stat.color} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
                <View style={styles.statChange}>
                  <Icon name="ArrowRight" size={12} color={stat.change.startsWith('+') ? Colors.green[500] : Colors.gray[400]} />
                  <Text style={[styles.changeText, { color: stat.change.startsWith('+') ? Colors.green[500] : Colors.gray[400] }]}>
                    {stat.change}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Commandes récentes</Text>
              <TouchableOpacity onPress={() => router.push('/merchant/orders')}>
                <Text style={[styles.seeAll, { color: Colors.blue[500] }]}>Voir tout</Text>
              </TouchableOpacity>
            </View>

            {recentOrders.map((order) => (
              <TouchableOpacity
                key={order.id}
                style={[styles.orderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => router.push(`/merchant/order/${order.id}`)}
              >
                <View style={styles.orderInfo}>
                  <Text style={[styles.orderId, { color: colors.text }]}>{order.id}</Text>
                  <Text style={[styles.customerName, { color: colors.textSecondary }]}>{order.customer}</Text>
                </View>
                <View style={styles.orderMeta}>
                  <Text style={[styles.orderAmount, { color: Colors.blue[500] }]}>
                    {order.amount.toLocaleString()} FCFA
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(order.status)}20` }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(order.status) }]}>
                      {getStatusLabel(order.status)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.quickActions}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Actions rapides</Text>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: Colors.blue[500] }]}
                onPress={() => router.push('/merchant/add-product')}
              >
                <Icon name="Plus" size={24} color="#FFFFFF" />
                <Text style={styles.actionText}>Ajouter un produit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: Colors.systemGray[500] }]}
                onPress={() => router.push('/merchant/edit-store')}
              >
                <Icon name="TrendingUp" size={24} color={Colors.blue[500]} />
                <Text style={[styles.actionText, { color: Colors.blue[500] }]}>Modifier boutique</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    width: '47%',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statChange: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  orderInfo: {
    flex: 1,
  },
  orderId: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  customerName: {
    fontSize: 13,
  },
  orderMeta: {
    alignItems: 'flex-end',
  },
  orderAmount: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  quickActions: {
    marginBottom: 24,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 16,
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
