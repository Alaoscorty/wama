import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Product } from '@/types';
import { productsApi } from '@/services/firestore';
import { useDebounce } from '@/hooks/useDebounce';
import { Skeleton } from '@/components/Skeleton';

// Products loaded from DB

const filters = ['Tout', 'Restaurants', 'Vêtements', 'Épicerie', 'Pharmacie'];

export default function ExploreScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('Tout');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(searchQuery.trim().toLowerCase(), 400);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    productsApi
      .getAvailable()
      .then((rows) => {
        if (!mounted) return;
        setProducts(rows);
      })
      .catch((e) => {
        console.warn('Explore load products failed:', e);
        if (!mounted) return;
        setError('Impossible de charger les produits');
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = debouncedQuery;
    const byText = q
      ? products.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q))
      : products;

    if (activeFilter === 'Tout') return byText;

    const map: Record<string, string> = {
      Restaurants: 'restaurant',
      'Vêtements': 'clothing',
      'Épicerie': 'grocery',
      Pharmacie: 'pharmacy',
    };
    const key = map[activeFilter];
    if (!key) return byText;
    return byText.filter((p) => (p.category || '').toLowerCase().includes(key));
  }, [products, debouncedQuery, activeFilter]);

  const renderProductCard = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={[styles.productCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/product/${item.id}`)}
    >
      <View style={[styles.productImage, { backgroundColor: Colors.blue[100] }]} />
      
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
          <View style={styles.ratingContainer}>
<Icon name="Star" size={12} color={Colors.systemGray[500]} />
            <Text style={[styles.rating, { color: colors.text }]}>{item.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={[styles.searchContainer, { backgroundColor: colors.input, borderColor: colors.border }]}>
<Icon name="Search" size={20} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Rechercher..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity style={[styles.filterButton, { backgroundColor: colors.input }]}>
<Icon name="Filter" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
      >
        {filters.map((filter) => (
          <TouchableOpacity
            key={filter}
            style={[
              styles.filterChip,
              {
                backgroundColor: activeFilter === filter ? Colors.blue[500] : colors.card,
                borderColor: colors.border,
              },
            ]}
            onPress={() => setActiveFilter(filter)}
          >
            <Text
              style={[
                styles.filterText,
                { color: activeFilter === filter ? '#FFFFFF' : colors.text },
              ]}
            >
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <FlatList
        data={filtered}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.productsList}
        columnWrapperStyle={styles.columnWrapper}
        ListEmptyComponent={
          loading ? (
            <View style={{ paddingTop: 8, gap: 16 }}>
              <View style={styles.columnWrapper}>
                <View style={[styles.productCard, { borderColor: colors.border }]}>
                  <Skeleton height={120} radius={0} />
                  <View style={{ padding: 12, gap: 8 }}>
                    <Skeleton height={12} width="70%" />
                    <Skeleton height={10} width="90%" />
                    <Skeleton height={12} width="40%" />
                  </View>
                </View>
                <View style={[styles.productCard, { borderColor: colors.border }]}>
                  <Skeleton height={120} radius={0} />
                  <View style={{ padding: 12, gap: 8 }}>
                    <Skeleton height={12} width="70%" />
                    <Skeleton height={10} width="90%" />
                    <Skeleton height={12} width="40%" />
                  </View>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Icon name="Package" size={48} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {error ? error : 'Aucun produit trouvé'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                {error ? 'Réessayez plus tard' : 'Essayez une autre recherche'}
              </Text>
            </View>
          )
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
    padding: 16,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersContainer: {
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
  },
  productsList: {
    padding: 16,
    gap: 16,
  },
  columnWrapper: {
    gap: 16,
  },
  productCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  productImage: {
    width: '100%',
    height: 120,
  },
  productInfo: {
    padding: 12,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 12,
    marginBottom: 8,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

