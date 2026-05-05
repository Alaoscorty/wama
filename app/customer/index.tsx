import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Store, StoreCategory } from '@/types';
import { storesService } from '@/services/stores';
import { Skeleton } from '@/components/Skeleton';
import { useDebounce } from '@/hooks/useDebounce';

const categories: { key: StoreCategory; iconName: 'Utensils' | 'Shirt' | 'Sparkles' | 'ShoppingCart' | 'Smartphone' | 'Pill' | 'MoreHorizontal'; label: string; color: string }[] = [
  { key: 'restaurant', iconName: 'Utensils', label: 'Restaurants', color: '#FF6B6B' },
  { key: 'clothing', iconName: 'Shirt', label: 'Vêtements', color: '#4ECDC4' },
  { key: 'perfume', iconName: 'Sparkles', label: 'Parfums', color: '#95E1D3' },
  { key: 'grocery', iconName: 'ShoppingCart', label: 'Épicerie', color: '#F38181' },
  { key: 'electronics', iconName: 'Smartphone', label: 'Électronique', color: '#AA96DA' },
  { key: 'pharmacy', iconName: 'Pill', label: 'Pharmacie', color: '#FCBAD3' },
  { key: 'other', iconName: 'MoreHorizontal', label: 'Autres', color: '#A8D8EA' },
];

const banners = [
  {
    id: '1',
    title: 'Livraison gratuite',
    subtitle: 'Sur votre première commande',
    color: Colors.blue[500],
  },
  {
    id: '2',
    title: '-20% de réduction',
    subtitle: 'Sur les restaurants partenaires',
    color: Colors.systemGray[500],
  },
  {
    id: '3',
    title: 'Nouveau : Demandes perso',
    subtitle: 'Décrivez ce que vous cherchez',
    color: Colors.green[500],
  },
];

export default function CustomerHome() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<StoreCategory | null>(null);
  const [stores, setStores] = useState<Store[]>([]);
  const [loadingStores, setLoadingStores] = useState(true);
  const [error, setError] = useState('');
  const debouncedQuery = useDebounce(searchQuery.trim().toLowerCase(), 350);

  useEffect(() => {
    setLoadingStores(true);
    setError('');
    const unsub = storesService.subscribeStores(selectedCategory || undefined, (rows) => {
      setStores(rows);
      setLoadingStores(false);
    });
    return () => unsub();
  }, [selectedCategory]);

  const loadStores = () => {
    setLoadingStores(true);
    setError('');
    const unsub = storesService.subscribeStores(selectedCategory || undefined, (rows) => {
      setStores(rows);
      setLoadingStores(false);
    });
    return unsub;
  };

  const filteredStores = useMemo(() => {
    const q = debouncedQuery;
    if (!q) return stores;
    return stores.filter(
      (store) =>
        store.name.toLowerCase().includes(q) ||
        store.description.toLowerCase().includes(q)
    );
  }, [stores, debouncedQuery]);

  const renderStoreCard = ({ item }: { item: Store }) => (
    <TouchableOpacity
      style={[styles.storeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/store/${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.storeImageContainer}>
        <View style={[styles.storeImage, { backgroundColor: Colors.blue[100] }]}>
          <Icon name="ShoppingBag" size={40} color={Colors.blue[500]} />
        </View>
        <View style={[styles.badge, { backgroundColor: item.isOpen ? Colors.green[500] : Colors.gray[400] }]}>
          <Text style={styles.badgeText}>{item.isOpen ? 'Ouvert' : 'Fermé'}</Text>
        </View>
      </View>
      
      <View style={styles.storeInfo}>
        <Text style={[styles.storeName, { color: colors.text }]}>{item.name}</Text>
        <Text style={[styles.storeDescription, { color: colors.textSecondary }]} numberOfLines={1}>
          {item.description}
        </Text>
        
        <View style={styles.storeMeta}>
          <View style={styles.ratingContainer}>
            <Icon name="Star" size={14} color={Colors.amber[400]} />
            <Text style={[styles.rating, { color: colors.text }]}>{item.rating.toFixed(1)}</Text>
            <Text style={[styles.reviewCount, { color: colors.textMuted }]}>({item.reviewCount})</Text>
          </View>
          
          <View style={styles.deliveryInfo}>
            <Icon name="Clock" size={14} color={colors.textMuted} />
            <Text style={[styles.deliveryTime, { color: colors.textSecondary }]}>
              {item.deliveryTime}
            </Text>
          </View>
        </View>
        
        <View style={styles.deliveryFee}>
          <Icon name="MapPin" size={14} color={colors.textMuted} />
          <Text style={[styles.deliveryFeeText, { color: colors.textSecondary }]}>
            Livraison {item.deliveryFee} FCFA
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loadingStores) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ padding: 16, gap: 12 }}>
          <Skeleton height={18} width="55%" />
          <Skeleton height={44} radius={14} />
          <Skeleton height={120} radius={18} />
          <Skeleton height={22} width="40%" style={{ marginTop: 12 }} />
          <Skeleton height={96} radius={18} />
          <Skeleton height={96} radius={18} />
          <Skeleton height={96} radius={18} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.header, { backgroundColor: Colors.blue[500] }]}>
          <View style={styles.locationContainer}>
            <Icon name="MapPin" size={20} color="#FFFFFF" />
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.address?.street || "Abidjan, Côte d'Ivoire"}
            </Text>
            <Icon name="ChevronRight" size={20} color="#FFFFFF" />
          </View>

          <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
            <Icon name="Search" size={20} color={colors.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Rechercher un restaurant, un produit..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannersContainer}
        >
          {banners.map((banner) => (
            <TouchableOpacity
              key={banner.id}
              style={[styles.banner, { backgroundColor: banner.color }]}
              activeOpacity={0.8}
            >
              <Text style={styles.bannerTitle}>{banner.title}</Text>
              <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Catégories</Text>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            <TouchableOpacity
              style={[
                styles.categoryCard,
                {
                  backgroundColor: selectedCategory === null ? Colors.blue[500] : colors.card,
                  borderColor: colors.border,
                },
              ]}
              onPress={() => setSelectedCategory(null)}
            >
              <Text
                style={[
                  styles.categoryLabel,
                  { color: selectedCategory === null ? '#FFFFFF' : colors.text },
                ]}
              >
                Tout
              </Text>
            </TouchableOpacity>
            {categories.map((category) => {
              const isSelected = selectedCategory === category.key;
              return (
                <TouchableOpacity
                  key={category.key}
                  style={[
                    styles.categoryCard,
                    {
                      backgroundColor: isSelected ? category.color : colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setSelectedCategory(category.key)}
                >
                  <Icon
                    name={category.iconName}
                    size={24}
                    color={isSelected ? '#FFFFFF' : category.color}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      { color: isSelected ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {category.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Boutiques populaires</Text>
          {error ? (
            <View style={styles.errorContainer}>
              <Icon name="AlertCircle" size={24} color={Colors.red[500]} />
              <Text style={[styles.errorText, { color: Colors.red[500] }]}>{error}</Text>
              <TouchableOpacity onPress={loadStores} style={styles.retryButton}>
                <Text style={styles.retryText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={filteredStores}
              renderItem={renderStoreCard}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              contentContainerStyle={styles.storesList}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Icon name="Store" size={48} color={colors.textMuted} />
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    Aucune boutique disponible pour le moment
                  </Text>
                  <TouchableOpacity onPress={loadStores} style={styles.refreshButton}>
                    <Text style={styles.refreshText}>Actualiser</Text>
                  </TouchableOpacity>
                </View>
              }
            />
          )}
        </View>

        <TouchableOpacity
          style={[styles.customRequestCard, { backgroundColor: Colors.blue[500] }]}
          onPress={() => router.push('/customer/custom-request')}
          activeOpacity={0.9}
        >
          <View style={styles.customRequestContent}>
            <Text style={styles.customRequestTitle}>Demande personnalisée</Text>
            <Text style={styles.customRequestSubtitle}>
              Décrivez ce que vous cherchez et on s{"'"}occupe du reste
            </Text>
          </View>
          <View style={styles.customRequestIcon}>
            <Icon name="ShoppingBag" size={32} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    padding: 16,
    paddingTop: 8,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  bannersContainer: {
    padding: 16,
    gap: 12,
  },
  banner: {
    width: 280,
    padding: 20,
    borderRadius: 16,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  categoriesContainer: {
    gap: 12,
  },
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 80,
    gap: 8,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  storesList: {
    gap: 16,
  },
  storeCard: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  storeImageContainer: {
    position: 'relative',
  },
  storeImage: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  storeInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  storeName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  storeDescription: {
    fontSize: 12,
    marginBottom: 8,
  },
  storeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 13,
    fontWeight: '600',
  },
  reviewCount: {
    fontSize: 12,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deliveryTime: {
    fontSize: 12,
  },
  deliveryFee: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deliveryFeeText: {
    fontSize: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.blue[500],
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  refreshButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: Colors.blue[100],
    borderRadius: 8,
  },
  refreshText: {
    color: Colors.blue[500],
    fontWeight: '600',
  },
  customRequestCard: {
    margin: 16,
    marginTop: 24,
    padding: 20,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  customRequestContent: {
    flex: 1,
  },
  customRequestTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  customRequestSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 18,
  },
  customRequestIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
