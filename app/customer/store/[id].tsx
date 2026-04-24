import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { storesService } from '@/services/stores';
import type { Store, Product } from '@/types';
import { Skeleton, SkeletonCard } from '@/components/Skeleton';

export default function StoreDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const storeId = id || '';
  const { colors } = useTheme();
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!storeId) return;
    let unsub: (() => void) | undefined;
    setIsLoading(true);
    (async () => {
      try {
        const storeData = await storesService.getStoreById(storeId);
        setStore(storeData);
        unsub = storesService.subscribeProductsByStore(storeId, (rows) => {
          setProducts(rows.filter((p) => p.isAvailable));
          setIsLoading(false);
        });
      } catch (e) {
        console.warn('StoreDetails load failed:', e);
        setIsLoading(false);
      }
    })();
    return () => unsub?.();
  }, [storeId]);

  const categories = useMemo(() => ['all', ...Array.from(new Set(products.map((p) => p.category)))], [products]);

  const filteredProducts = selectedCategory === 'all'
    ? products
    : products.filter((p) => p.category === selectedCategory);

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/product/${item.id}`)}
    >
      <View style={[styles.productImage, { backgroundColor: Colors.blue[100] }]}>
        {item.isFeatured && (
          <View style={styles.featuredBadge}>
            <Text style={styles.featuredText}>Populaire</Text>
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={[styles.productName, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={[styles.productDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.productFooter}>
          <Text style={[styles.productPrice, { color: Colors.blue[500] }]}>
            {item.price.toLocaleString()} FCFA
          </Text>
          {item.originalPrice && (
            <Text style={[styles.originalPrice, { color: colors.textMuted }]}>
              {item.originalPrice.toLocaleString()} FCFA
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (isLoading || !store) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton height={220} radius={18} />
          <Skeleton height={18} width="60%" />
          <Skeleton height={12} width="85%" />
          <Skeleton height={12} width="70%" />
          <Skeleton height={120} radius={18} style={{ marginTop: 12 }} />
          <Skeleton height={18} width="30%" style={{ marginTop: 8 }} />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Icon name="Heart" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Icon name="Share2" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.storeHeader, { backgroundColor: Colors.blue[500] }]}>
          <View style={styles.storeInfo}>
            <Text style={styles.storeName}>{store.name}</Text>
            <Text style={styles.storeDescription}>{store.description}</Text>
            
            <View style={styles.ratingRow}>
              <View style={styles.rating}>
                <Icon name="Star" size={16} fill={Colors.systemGray[500]} color={Colors.systemGray[500]} />
                <Text style={styles.ratingText}>{store.rating}</Text>
                <Text style={styles.reviewCount}>({store.reviewCount} avis)</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: store.isOpen ? Colors.green[500] : Colors.gray[400] }]}>
                <Text style={styles.statusText}>{store.isOpen ? 'Ouvert' : 'Fermé'}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.detailRow}>
            <Icon name="Clock" size={18} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              Livraison: {store.deliveryTime}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="MapPin" size={18} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {store.address.street}, {store.address.city}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="Phone" size={18} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              {store.phone}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="Info" size={18} color={colors.textMuted} />
            <Text style={[styles.detailText, { color: colors.textSecondary }]}>
              Min. {store.minOrderAmount.toLocaleString()} FCFA • Livraison {store.deliveryFee.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: selectedCategory === category ? Colors.blue[500] : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text
                style={[
                  styles.categoryText,
                  { color: selectedCategory === category ? '#FFFFFF' : colors.text },
                ]}
              >
                {category === 'all' ? 'Tout' : category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.productsSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Menu</Text>
          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.productsList}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  storeHeader: {
    padding: 16,
    paddingTop: 0,
    paddingBottom: 24,
  },
  storeInfo: {
    gap: 8,
  },
  storeName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  storeDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  reviewCount: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  detailsCard: {
    margin: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  productsSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  productsList: {
    gap: 12,
  },
  productCard: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  productImage: {
    width: 100,
    height: 100,
    position: 'relative',
  },
  featuredBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.systemGray[500],
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  featuredText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.blue[500],
  },
  productInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 13,
    marginBottom: 8,
    lineHeight: 18,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: '700',
  },
  originalPrice: {
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
});
