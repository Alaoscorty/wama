import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';
import { adminService } from '@/services/admin';
import { Colors } from '@/theme/colors';

export default function Analytics() {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<{ todayRevenue: number; monthlyRevenue: number; todayOrders: number }>({
    todayRevenue: 0,
    monthlyRevenue: 0,
    todayOrders: 0,
  });

  useEffect(() => {
    (async () => {
      try {
        const dash = await adminService.getDashboardStats();
        setStats({
          todayRevenue: dash.todayRevenue,
          monthlyRevenue: dash.monthlyRevenue,
          todayOrders: dash.todayOrders,
        });
      } catch (e) {
        console.warn('Admin analytics load failed:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, styles.container]}>
      <Text style={[styles.title, { color: colors.text }]}>Analytics</Text>
      {loading ? (
        <ActivityIndicator color={Colors.blue[500]} />
      ) : (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.row, { color: colors.text }]}>Commandes aujourd’hui: {stats.todayOrders}</Text>
          <Text style={[styles.row, { color: colors.text }]}>Revenus aujourd’hui: {stats.todayRevenue.toLocaleString()} FCFA</Text>
          <Text style={[styles.row, { color: colors.text }]}>Revenus mensuels: {stats.monthlyRevenue.toLocaleString()} FCFA</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, width: '100%', gap: 8 },
  row: { fontSize: 14, fontWeight: '600' },
});

