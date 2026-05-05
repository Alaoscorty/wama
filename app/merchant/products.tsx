import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Product } from '@/types';
import { storesService } from '@/services/stores';
import { SkeletonCard } from '@/components/Skeleton';

// Products will be loaded from DB

export default function ProductsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let unsubscribe: (() => void) | undefined;
    setLoading(true);
    (async () => {
      try {
        const store = await storesService.getStoreByOwner(user.id);
        if (!store) {
          setProducts([]);
          setLoading(false);
          return;
        }
        unsubscribe = storesService.subscribeProductsByStore(store.id, (rows) => {
          setProducts(rows);
          setLoading(false);
        });
      } catch (error) {
        console.error('Erreur chargement produits:', error);
        setLoading(false);
      }
    })();

    return () => unsubscribe?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const toggleAvailability = async (productId: string) => {
    try {
      await storesService.updateProduct(productId, { isAvailable: !products.find(p => p.id === productId)?.isAvailable });
    } catch (error) {
      console.error('Erreur toggle:', error);
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      await storesService.deleteProduct(productId);
    } catch (error: any) {
      console.error('Erreur suppression produit:', error);
      const msg = error?.code === 'permission-denied' ? 'Permission refusée.' : 'Suppression impossible.';
      Alert.alert('Erreur', msg);
    }
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.productImage, { backgroundColor: Colors.blue[100] }]} />
      
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.productCategory, { color: colors.textSecondary }]}>{item.category}</Text>
        <Text style={[styles.productPrice, { color: Colors.blue[500] }]}>
          {item.price.toLocaleString()} FCFA
        </Text>
      </View>

      <View style={styles.productActions}>
        <Switch
          value={item.isAvailable}
          onValueChange={() => toggleAvailability(item.id)}
          trackColor={{ false: colors.border, true: Colors.green[500] }}
          thumbColor="#FFFFFF"
        />
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.input }]}>
            <Icon name="Edit2" size={16} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FEE2E2' }]} onPress={() => deleteProduct(item.id)}>
            <Icon name="Trash2" size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mes produits</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: Colors.blue[500] }]}
          onPress={() => router.push('/merchant/add-product')}
        >
          <Icon name="Plus" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productList}
        ListEmptyComponent={
          loading ? (
            <View style={{ paddingVertical: 16, gap: 12 }}>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : null
        }
      />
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productList: {
    padding: 16,
    gap: 12,
  },
  productCard: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  productInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  productCategory: {
    fontSize: 13,
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  productActions: {
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
