import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';

import { adminService } from '@/services/admin';
import { storesService } from '@/services/stores';
import type { Product } from '@/types';
import { useRouter } from 'expo-router';
import { SkeletonCard } from '@/components/Skeleton';

export default function AdminProducts() {
  const { colors } = useTheme();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [storeMap, setStoreMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    setLoading(true);
    (async () => {
      try {
        const storesData = await storesService.getAllStores();
        const nextMap: Record<string, string> = {};
        storesData.forEach((s) => {
          nextMap[s.id] = s.name;
        });
        setStoreMap(nextMap);
      } catch (e) {
        console.warn('AdminProducts stores load failed:', e);
      }
      unsub = adminService.subscribeAllProducts((rows) => {
        setProducts(rows);
        setLoading(false);
      });
    })();

    return () => unsub?.();
  }, []);

  const handleDelete = (productId: string) => {
    Alert.alert(
      'Confirmer suppression',
      'Supprimer ce produit ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminService.deleteProduct(productId);
              setProducts(products.filter(p => p.id !== productId));
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer le produit');
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: Product }) => (
    <View style={[styles.item, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.itemInfo}>
        <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.details, { color: colors.textSecondary }]}>
          {item.price.toLocaleString()} FCFA • {storeMap[item.storeId] || 'Magasin inconnu'}
        </Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity 
          style={[styles.editButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push(`/admin/product-edit/${item.id}`)}
        >
          <Icon name="Edit" size={16} color="#FFF" />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.deleteButton, { backgroundColor: '#EF4444' }]}
          onPress={() => handleDelete(item.id)}
        >
          <Icon name="Trash2" size={16} color="#FFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Tous les produits</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => router.push('/admin/product-add')}
        >
          <Icon name="Plus" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View style={{ padding: 16, gap: 12 }}>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 24, alignItems: 'center' }}>
              <Text style={{ color: colors.textMuted }}>Aucun produit</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontWeight: '700' },
  addButton: {
    padding: 12,
    borderRadius: 12,
  },
  list: { padding: 16 },
  item: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 16, 
    borderRadius: 16, 
    borderWidth: 1, 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  itemInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  details: { fontSize: 14 },
  actions: { flexDirection: 'row', gap: 8 },
  editButton: { padding: 8, borderRadius: 8 },
  deleteButton: { padding: 8, borderRadius: 8 },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

