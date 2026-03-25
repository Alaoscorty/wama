import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  Users,
  Star,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';

const { width: _width } = Dimensions.get('window');

const salesData = [
  { day: 'Lun', value: 45000 },
  { day: 'Mar', value: 52000 },
  { day: 'Mer', value: 48000 },
  { day: 'Jeu', value: 61000 },
  { day: 'Ven', value: 75000 },
  { day: 'Sam', value: 82000 },
  { day: 'Dim', value: 68000 },
];

const stats = [
  {
    label: 'Revenus totaux',
    value: '431,000',
    change: '+23%',
    isPositive: true,
    icon: DollarSign,
    color: Colors.green[500],
  },
  {
    label: 'Commandes',
    value: '89',
    change: '+15%',
    isPositive: true,
    icon: ShoppingBag,
    color: Colors.wine[500],
  },
  {
    label: 'Clients',
    value: '234',
    change: '+8%',
    isPositive: true,
    icon: Users,
    color: Colors.yellow[500],
  },
  {
    label: 'Note moyenne',
    value: '4.8',
    change: '-0.1',
    isPositive: false,
    icon: Star,
    color: Colors.wine[400],
  },
];

export default function AnalyticsScreen() {
  const { colors } = useTheme();
  const maxValue = Math.max(...salesData.map(d => d.value));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Statistiques</Text>
          <View style={styles.periodSelector}>
            <TouchableOpacity style={[styles.periodBtn, { backgroundColor: Colors.wine[500] }]}>
              <Text style={styles.periodText}>7 jours</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.periodBtn, { backgroundColor: colors.input }]}>
              <Text style={[styles.periodText, { color: colors.text }]}>30 jours</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {stats.map((stat, index) => (
            <View
              key={index}
              style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <stat.icon size={20} color={stat.color} />
              </View>
              <View style={styles.statContent}>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              </View>
              <View style={[styles.changeBadge, { backgroundColor: stat.isPositive ? '#DCFCE7' : '#FEE2E2' }]}>
                {stat.isPositive ? (
                  <TrendingUp size={12} color={Colors.green[500]} />
                ) : (
                  <TrendingDown size={12} color="#EF4444" />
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
            {salesData.map((item, index) => (
              <View key={index} style={styles.barContainer}>
                <View style={styles.barWrapper}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: `${(item.value / maxValue) * 100}%`,
                        backgroundColor: item.value === maxValue ? Colors.wine[500] : Colors.wine[300],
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
            <Text style={[styles.summaryValue, { color: colors.text }]}>4,845 FCFA</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Articles vendus</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>156</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Taux de conversion</Text>
            <Text style={[styles.summaryValue, { color: Colors.green[500] }]}>68%</Text>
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
});
