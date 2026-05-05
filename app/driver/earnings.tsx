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
import { ordersApi } from '@/services/firestore';
import { isToday, format } from 'date-fns';

interface EarningsData {
  today: number;
  week: number;
  month: number;
  totalDeliveries: number;
  weekly: Array<{ day: string; earnings: number }>;
  transactions: Array<{
    id: string;
    type: 'earning' | 'withdrawal';
    description: string;
    amount: number;
    date: string;
  }>;
}

export default function DriverEarnings() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setError('Utilisateur non connecté');
      setLoading(false);
      return;
    }

    const unsubscribe = ordersApi.realTime((orders) => {
      const driverOrders = orders.filter(o => o.driverId === user.id && o.status === 'delivered');
      
      const today = new Date();
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

      const todayEarnings = driverOrders
        .filter(o => isToday(new Date(o.actualDeliveryTime || o.updatedAt)))
        .reduce((sum, o) => sum + o.deliveryFee * 0.7, 0);

      const weekEarnings = driverOrders
        .filter(o => new Date(o.actualDeliveryTime || o.updatedAt) >= weekStart && new Date(o.actualDeliveryTime || o.updatedAt) <= weekEnd)
        .reduce((sum, o) => sum + o.deliveryFee * 0.7, 0);

      const monthEarnings = driverOrders
        .filter(o => new Date(o.actualDeliveryTime || o.updatedAt) >= monthStart)
        .reduce((sum, o) => sum + o.deliveryFee * 0.7, 0);

      const weeklyDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      const weekly = weeklyDays.map((day, i) => {
        const dayDate = new Date(weekStart);
        dayDate.setDate(weekStart.getDate() + i);
        const dayEarnings = driverOrders
          .filter(o => {
            const deliveryDate = new Date(o.actualDeliveryTime || o.updatedAt);
            return deliveryDate.toDateString() === dayDate.toDateString();
          })
          .reduce((sum, o) => sum + o.deliveryFee * 0.7, 0);
        return { day, earnings: dayEarnings };
      });

      const recentTransactions = driverOrders
        .slice(0, 4)
        .map(o => ({
          id: o.id,
          type: 'earning' as const,
          description: `Livraison #${o.id.slice(-4)}`,
          amount: o.deliveryFee * 0.7,
          date: format(new Date(o.updatedAt), 'HH:mm'),
        }))
        .reverse();

      setData({
        today: todayEarnings,
        week: weekEarnings,
        month: monthEarnings,
        totalDeliveries: driverOrders.length,
        weekly,
        transactions: recentTransactions,
      });

      setLoading(false);
    });

    return unsubscribe;
  }, [user?.id]);

  const totalEarnings = data?.weekly.reduce((sum, d) => sum + d.earnings, 0) || 0;
  const maxEarnings = Math.max(...(data?.weekly.map(d => d.earnings) || [0]));

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color={Colors.blue[500]} style={{ flex: 1 }} />
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.error}>{error || 'Aucune donnée disponible'}</Text>
      </SafeAreaView>
    );
  }

  const driverStats = [
    { label: 'Gains aujourdhui', value: data.today.toLocaleString(), change: '+15%', iconName: 'TrendingUp' as const },
    { label: 'Cette semaine', value: data.week.toLocaleString(), change: '+23%', iconName: 'TrendingUp' as const },
    { label: 'Ce mois', value: data.month.toLocaleString(), change: '+18%', iconName: 'TrendingUp' as const },
    { label: 'Total livraisons', value: data.totalDeliveries.toString(), change: '+12', iconName: 'Wallet' as const },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Mes gains</Text>
        </View>

        <View style={[styles.balanceCard, { backgroundColor: Colors.blue[500] }]}>
          <Text style={styles.balanceLabel}>Solde disponible</Text>
          <Text style={styles.balanceValue}>{data.today.toLocaleString()} FCFA</Text>
          <TouchableOpacity style={styles.withdrawBtn}>
            <Text style={styles.withdrawText}>Retirer</Text>
            <Icon name="ArrowRight" size={16} color={Colors.blue[500]} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          {driverStats.map((stat, index) => (
            <View
              key={index}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.statIcon, { backgroundColor: Colors.blue[100] }]}>
                <Icon name={stat.iconName} size={20} color={Colors.blue[500]} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              <Text style={[styles.statChange, { color: Colors.green[500] }]}>{stat.change}</Text>
            </View>
          ))}
        </View>

        <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>Cette semaine</Text>
            <TouchableOpacity style={styles.periodSelector}>
              <Icon name="Circle" size={16} color={colors.textMuted} />
              <Text style={[styles.periodText, { color: colors.textSecondary }]}>Cette semaine</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.chart}>
            {data.weekly.map((item, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${(item.earnings / maxEarnings) * 100}%`,
                        backgroundColor: item.earnings === maxEarnings ? Colors.blue[500] : Colors.blue[300],
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{item.day}</Text>
              </View>
            ))}
          </View>
          
          <View style={styles.chartSummary}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Total</Text>
            <Text style={[styles.summaryValue, { color: Colors.blue[500] }]}>
              {totalEarnings.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Transactions récentes</Text>
          
          {data.transactions.map((tx) => (
            <View
              key={tx.id}
              style={[styles.txCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.txInfo}>
                <Text style={[styles.txDesc, { color: colors.text }]}>{tx.description}</Text>
                <Text style={[styles.txDate, { color: colors.textSecondary }]}>{tx.date}</Text>
              </View>
              <Text
                style={[
                  styles.txAmount,
                  { color: tx.amount > 0 ? Colors.green[500] : '#EF4444' },
                ]}
              >
                {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} FCFA
              </Text>
            </View>
          ))}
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
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
  balanceCard: {
    margin: 16,
    marginTop: 0,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
  },
  balanceValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  withdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  withdrawText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.blue[500],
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
  statValue: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    marginLeft: 12,
  },
  statLabel: {
    fontSize: 12,
    marginRight: 8,
  },
  statChange: {
    fontSize: 12,
    fontWeight: '600',
  },
  chartCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  periodSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  periodText: {
    fontSize: 13,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 150,
    alignItems: 'flex-end',
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    width: '50%',
    height: 120,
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
  chartSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  txCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  txInfo: {
    flex: 1,
  },
  txDesc: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  txDate: {
    fontSize: 12,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  error: {
    flex: 1,
    textAlign: 'center',
    justifyContent: 'center',
    padding: 20,
  },
});

