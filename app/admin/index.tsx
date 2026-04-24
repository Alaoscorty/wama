import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme/colors';
import { adminService } from '@/services/admin';

const { width } = Dimensions.get('window');

export default function AdminDashboard() {
  const { colors } = useTheme();
  const [stats, setStats] = useState({
    totalUsers: 0,
    todayOrders: 0,
    todayRevenue: 0,
    activeDrivers: 0,
    openShops: 0,
    monthlyRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      try {
        const data = await adminService.getDashboardStats();
        setStats(data);
      } catch (error) {
        console.error('Erreur chargement stats:', error);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const renderChart = (data: number[], color: string) => (
    <View style={styles.chartContainer}>
      <View style={styles.chartBarContainer}>
        {data.map((value, i) => (
          <View key={i} style={[styles.chartBar, { height: value * 40, backgroundColor: color }]} />
        ))}
      </View>
    </View>
  );

  const salesData = [0.2, 0.8, 0.6, 0.9, 0.4, 1.0, 0.7];
  const growthData = [0.3, 0.5, 0.4, 0.8, 0.6, 0.9, 1.0];

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.blue[500]} />
          <Text style={[styles.loadingText, { color: colors.text }]}>Chargement du dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
          <Text style={styles.title}>Dashboard Admin</Text>
          <Text style={styles.subtitle}>Vue globale - {new Date().toLocaleDateString('fr-FR')}</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Icon name="Users" size={28} color={Colors.blue[500]} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalUsers.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Utilisateurs totaux</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Icon name="ShoppingBag" size={28} color={Colors.green[500]} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stats.todayOrders}</Text>
              <Text style={styles.statLabel}>Commandes aujourd{"'"}hui</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Icon name="DollarSign" size={28} color={Colors.green[500]} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stats.todayRevenue.toLocaleString()} FCFA</Text>
              <Text style={styles.statLabel}>Revenus aujourd{"'"}hui</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Icon name="Truck" size={28} color={Colors.yellow[500]} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stats.activeDrivers}</Text>
              <Text style={styles.statLabel}>Livreurs actifs</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card }]}>
              <Icon name="Store" size={28} color={Colors.blue[400]} />
              <Text style={[styles.statValue, { color: colors.text }]}>{stats.openShops}</Text>
              <Text style={styles.statLabel}>Boutiques ouvertes</Text>
            </View>
          </View>

          <View style={styles.chartsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Graphiques</Text>
            <View style={styles.chartRow}>
              <View style={styles.chartItem}>
                <Text style={[styles.chartTitle, { color: colors.text }]}>Ventes</Text>
                {renderChart(salesData, Colors.green[500])}
              </View>
              <View style={styles.chartItem}>
                <Text style={[styles.chartTitle, { color: colors.text }]}>Croissance</Text>
                {renderChart(growthData, Colors.blue[500])}
              </View>
            </View>
          </View>

          <View style={[styles.revenueCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.revenueTitle, { color: colors.text }]}>Revenus mensuels</Text>
            <Text style={styles.revenueValue}>{stats.monthlyRevenue.toLocaleString()} FCFA</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    padding: 24, 
    borderBottomLeftRadius: 24, 
    borderBottomRightRadius: 24,
    marginBottom: 20 
  },
  title: { color: '#fff', fontSize: 24, fontWeight: '800', marginBottom: 4 },
  subtitle: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '500' },
  content: { padding: 16, paddingBottom: 100 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  statCard: { 
    flex: 1, 
    minWidth: (width - 64) / 2.2, 
    padding: 20, 
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  statValue: { fontSize: 22, fontWeight: '800', marginTop: 12 },
  statLabel: { fontSize: 13, color: Colors.systemGray[500], textAlign: 'center', marginTop: 4 },
  chartsSection: { marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  chartRow: { flexDirection: 'row', gap: 12 },
  chartItem: { flex: 1 },
  chartTitle: { fontSize: 14, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  chartContainer: { height: 100, justifyContent: 'center', borderRadius: 16, padding: 12, backgroundColor: 'rgba(255,255,255,0.1)' },
  chartBarContainer: { flexDirection: 'row', gap: 8, justifyContent: 'space-around' },
  chartBar: { width: 8, borderRadius: 4 },
  revenueCard: { 
    padding: 24, 
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  revenueTitle: { fontSize: 16, marginBottom: 8 },
  revenueValue: { fontSize: 28, fontWeight: '900', color: Colors.green[500] },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16
  }
});

