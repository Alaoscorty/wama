import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Edit2, Trash2 } from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Product } from '@/types';

const mockProducts: Product[] = [
  {
    id: '1',
    storeId: '1',
    name: 'Poulet braisé',
    description: 'Poulet braisé avec alloco',
    price: 5000,
    category: 'Plats',
    isAvailable: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 156,
  },
  {
    id: '2',
    storeId: '1',
    name: 'Attiéké poisson',
    description: 'Attiéké avec poisson braisé',
    price: 3500,
    category: 'Plats',
    isAvailable: true,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 89,
  },
  {
    id: '3',
    storeId: '1',
    name: 'Garba',
    description: 'Attiéké avec thon et oignons',
    price: 2000,
    category: 'Plats',
    isAvailable: false,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 234,
  },
];

export default function ProductsScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [products, setProducts] = useState(mockProducts);

  const toggleAvailability = (productId: string) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === productId ? { ...p, isAvailable: !p.isAvailable } : p
      )
    );
  };

  const renderProduct = ({ item }: { item: Product }) => (
    <View style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.productImage, { backgroundColor: Colors.wine[100] }]} />
      
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.productCategory, { color: colors.textSecondary }]}>{item.category}</Text>
        <Text style={[styles.productPrice, { color: Colors.wine[500] }]}>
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
            <Edit2 size={16} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#FEE2E2' }]}>
            <Trash2 size={16} color="#EF4444" />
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
          style={[styles.addButton, { backgroundColor: Colors.wine[500] }]}
          onPress={() => router.push('/merchant/add-product')}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={products}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productList}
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
