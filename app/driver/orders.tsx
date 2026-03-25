import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Package, MapPin, Clock } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';

const mockDeliveries = [
  {
    id: 'DEL001',
    store: 'Chez Mama',
    customer: 'Jean Dupont',
    address: 'Rue des Jardins, Abidjan',
    amount: 2500,
    status: 'delivered',
    date: 'Aujourd\'hui, 14:30',
  },
  {
    id: 'DEL002',
    store: 'Fashion Hub',
    customer: 'Marie Koffi',
    address: 'Cocody, Abidjan',
    amount: 3200,
    status: 'delivered',
    date: 'Aujourd\'hui, 12:15',
  },
  {
    id: 'DEL003',
    store: 'Pharmacie du Coin',
    customer: 'Paul Yao',
    address: 'Plateau, Abidjan',
    amount: 1800,
    status: 'delivered',
    date: 'Hier, 18:45',
  },
];

export default function DriverOrders() {
  const { colors } = useTheme();
  const [filter, setFilter] = useState<'all' | 'today' | 'week'>('all');

  const filteredDeliveries = filter === 'all' 
    ? mockDeliveries 
    : filter === 'today' 
      ? mockDeliveries.filter(d => d.date.includes('Aujourd'))
      : mockDeliveries;

  const totalEarnings = filteredDeliveries.reduce((sum, d) => sum + d.amount, 0);

  const renderDelivery = ({ item }: { item: typeof mockDeliveries[0] }) => (
    <View style={[styles.deliveryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.deliveryHeader}>
        <Text style={[styles.deliveryId, { color: colors.text }]}>{item.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: Colors.green[500] + '20' }]}>
          <Text style={[styles.statusText, { color: Colors.green[500] }]}>Livrée</Text>
        </View>
      </View>

      <View style={styles.deliveryInfo}>
        <View style={styles.infoRow}>
          <Package size={16} color={colors.textMuted} />
          <Text style={[styles.infoText, { color: colors.text }]}>{item.store}</Text>
        </View>
        <View style={styles.infoRow}>
          <MapPin size={16} color={colors.textMuted} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>{item.address}</Text>
        </View>
        <View style={styles.infoRow}>
          <Clock size={16} color={colors.textMuted} />
          <Text style={[styles.infoText, { color: colors.textSecondary }]}>{item.date}</Text>
        </View>
      </View>

      <View style={styles.deliveryFooter}>
        <Text style={[styles.earnings, { color: Colors.wine[500] }]}>
          +{item.amount.toLocaleString()} FCFA
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mes livraisons</Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: Colors.wine[500] }]}>
        <Text style={styles.summaryLabel}>Gains totaux</Text>
        <Text style={styles.summaryValue}>{totalEarnings.toLocaleString()} FCFA</Text>
        <Text style={styles.summarySubtext}>{filteredDeliveries.length} livraisons</Text>
      </View>

      <View style={styles.filterContainer}>
        {(['all', 'today', 'week'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterBtn,
              {
                backgroundColor: filter === f ? Colors.wine[500] : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === f ? '#FFFFFF' : colors.text },
              ]}
            >
              {f === 'all' ? 'Tout' : f === 'today' ? 'Aujourd\'hui' : 'Cette semaine'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredDeliveries}
        renderItem={renderDelivery}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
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
  summaryCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  summaryLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  summarySubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '500',
  },
  list: {
    padding: 16,
    gap: 12,
  },
  deliveryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  deliveryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  deliveryId: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deliveryInfo: {
    gap: 8,
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 14,
  },
  deliveryFooter: {
    alignItems: 'flex-end',
  },
  earnings: {
    fontSize: 16,
    fontWeight: '700',
  },
});
