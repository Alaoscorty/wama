import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Wallet,
  TrendingUp,
  Calendar,
  ArrowUpRight,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';

const weeklyData = [
  { day: 'Lun', earnings: 8500 },
  { day: 'Mar', earnings: 12000 },
  { day: 'Mer', earnings: 6500 },
  { day: 'Jeu', earnings: 15000 },
  { day: 'Ven', earnings: 18200 },
  { day: 'Sam', earnings: 22000 },
  { day: 'Dim', earnings: 12500 },
];

const stats = [
  { label: 'Gains aujourd\'hui', value: '12,500', change: '+15%', icon: TrendingUp },
  { label: 'Cette semaine', value: '94,700', change: '+23%', icon: TrendingUp },
  { label: 'Ce mois', value: '342,000', change: '+18%', icon: TrendingUp },
  { label: 'Total livraisons', value: '156', change: '+12', icon: Wallet },
];

const transactions = [
  { id: 'TX001', type: 'earning', description: 'Livraison #ORD001', amount: 2500, date: '14:30' },
  { id: 'TX002', type: 'earning', description: 'Livraison #ORD002', amount: 3200, date: '12:15' },
  { id: 'TX003', type: 'withdrawal', description: 'Retrait Mobile Money', amount: -25000, date: 'Hier' },
  { id: 'TX004', type: 'earning', description: 'Livraison #ORD003', amount: 1800, date: 'Hier' },
];

export default function DriverEarnings() {
  const { colors } = useTheme();
  const totalEarnings = weeklyData.reduce((sum, d) => sum + d.earnings, 0);
  const maxEarnings = Math.max(...weeklyData.map(d => d.earnings));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Mes gains</Text>
        </View>

        <View style={[styles.balanceCard, { backgroundColor: Colors.wine[500] }]}>
          <Text style={styles.balanceLabel}>Solde disponible</Text>
          <Text style={styles.balanceValue}>47,500 FCFA</Text>
          <TouchableOpacity style={styles.withdrawBtn}>
            <Text style={styles.withdrawText}>Retirer</Text>
            <ArrowUpRight size={16} color={Colors.wine[500]} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <View
              key={index}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.statIcon, { backgroundColor: Colors.wine[100] }]}>
                <stat.icon size={20} color={Colors.wine[500]} />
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
              <Calendar size={16} color={colors.textMuted} />
              <Text style={[styles.periodText, { color: colors.textSecondary }]}>Cette semaine</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.chart}>
            {weeklyData.map((item, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${(item.earnings / maxEarnings) * 100}%`,
                        backgroundColor: item.earnings === maxEarnings ? Colors.wine[500] : Colors.wine[300],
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
            <Text style={[styles.summaryValue, { color: Colors.wine[500] }]}>
              {totalEarnings.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Transactions récentes</Text>
          
          {transactions.map((tx) => (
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
    color: Colors.wine[500],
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
});
