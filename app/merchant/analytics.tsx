import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { ordersApi, productsApi } from '@/services/firestore';

interface MerchantStats {
  totalRevenue: number;
  ordersCount: number;
  customersCount: number;
  averageRating: number;
  weeklySales: Array<{ day: string; value: number }>;
  averageBasket: number;
  itemsSold: number;
  conversionRate: string;
}

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [stats, setStats] = useState<MerchantStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    const unsubscribeOrders = ordersApi.realTime((orders) => {
      const storeOrders = orders.filter((o: any) => o.storeId === user.id);
      const storeCustomers = new Set(storeOrders.map((o: any) => o.customerId));
      const deliveredOrders = storeOrders.filter((o: any) => o.status === 'delivered');
      
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      
      const weeklyDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      const weeklySales = weeklyDays.map((day, i) => {
        const dayDate = new Date(weekStart);
        dayDate.setDate(weekStart.getDate() + i);
        const daySales = storeOrders
          .filter((o: any) => {
            const orderDate = new Date(o.createdAt);
            return orderDate.toDateString() === dayDate.toDateString();
          })
          .reduce((sum: number, o: any) => sum + o.total, 0);
        return { day, value: daySales };
      });

      const totalRevenue = storeOrders.reduce((sum: number, o: any) => sum + o.total, 0);
      const maxWeekly = Math.max(...stats!.weeklySales.map((d) => d.value), 1);
      const averageBasket = totalRevenue / storeOrders.length || 0;
      const itemsSold = storeOrders.reduce((sum: number, o: any) => sum + o.items.reduce((s: number, i: any) => s + i.quantity, 0), 0);
      const conversionRate = ((storeOrders.length / Array.from(storeCustomers).length) * 100).toFixed(0) + '%';

      setStats({
        totalRevenue,
        ordersCount: storeOrders.length,
        customersCount: storeCustomers.size,
        averageRating: 4.8, // À implémenter avec ratings
        weeklySales,
        averageBasket,
        itemsSold,
        conversionRate,
      });

      setLoading(false);
    });

    return () => unsubscribeOrders();
  }, [user?.id]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={Colors.blue[500]} style={styles.loading} />
      </SafeAreaView>
    );
  }

  if (error || !stats) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={styles.error}>{error || 'Aucune donnée disponible'}</Text>
      </SafeAreaView>
    );
  }

  const merchantStats = [
    {
      label: 'Revenus totaux',
      value: stats.totalRevenue.toLocaleString(),
      change: '+23%',
      isPositive: true,
      iconName: 'DollarSign' as const,
      color: Colors.green[500],
    },
    {
      label: 'Commandes',
      value: stats.ordersCount.toString(),
      change: '+15%',
      isPositive: true,
      iconName: 'ShoppingBag' as const,
      color: Colors.blue[500],
    },
    {
      label: 'Clients',
      value: stats.customersCount.toString(),
      change: '+8%',
      isPositive: true,
      iconName: 'Users' as const,
      color: Colors.systemGray[500],
    },
    {
      label: 'Note moyenne',
      value: stats.averageRating.toFixed(1),
      change: '-0.1',
      isPositive: false,
      iconName: 'Star' as const,
      color: Colors.blue[400],
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Statistiques</Text>
          <View style={styles.periodSelector}>
            <TouchableOpacity style={[styles.periodBtn, { backgroundColor: Colors.blue[500] }]}>
              <Text style={styles.periodText}>7 jours</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.periodBtn, { backgroundColor: colors.input }]}>
              <Text style={[styles.periodText, { color: colors.text }]}>30 jours</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {merchantStats.map((stat, index) => (
            <View
              key={index}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <Icon name={stat.iconName} size={20} color={stat.color} />
              </View>
              <View style={styles.statContent}>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              </View>
              <View style={[styles.changeBadge, { backgroundColor: stat.isPositive ? '#DCFCE7' : '#FEE2E2' }]}>
                {stat.isPositive ? (
                  <Icon name="TrendingUp" size={12} color={Colors.green[500]} />
                ) : (
                  <Icon name="TrendingDown" size={12} color="#EF4444" />
                )}
                <Text style={[styles.changeText, { color: stat.isPositive ? Colors.green[500] : '#EF4444' }]}>
                  {stat.change}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>Ventes de la semaine</Text>
          
          <View style={styles.chart}>
            {stats.weeklySales.map((item, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${(item.value / Math.max(...stats.weeklySales.map((s) => s.value))) * 100}%`,
                        backgroundColor: item.value === Math.max(...stats.weeklySales.map((s) => s.value)) ? Colors.blue[500] : Colors.blue[300],
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{item.day}</Text>
                <Text style={[styles.barValue, { color: colors.textMuted }]}>
                  {(item.value / 1000).toFixed(0)}k
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.summaryTitle, { color: colors.text }]}>Résumé</Text>
          
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Panier moyen</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{stats.averageBasket.toLocaleString()} FCFA</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Articles vendus</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{stats.itemsSold.toLocaleString()}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Taux de conversion</Text>
            <Text style={[styles.summaryValue, { color: Colors.green[500] }]}>{stats.conversionRate}</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
    padding: 4,
    gap: 4,
  },
  periodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  periodText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statsGrid: {
    padding: 16,
    gap: 12,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
    marginLeft: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 13,
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartCard: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 20,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 200,
    alignItems: 'flex-end',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    width: '60%',
    height: 160,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
  },
  barLabel: {
    fontSize: 11,
    marginTop: 8,
  },
  barValue: {
    fontSize: 10,
    marginTop: 2,
  },
  summaryCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
  },
  error: {
    flex: 1,
    textAlign: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});
