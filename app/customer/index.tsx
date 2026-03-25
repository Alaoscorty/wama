import React, { useState } from 'react';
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
import {
  Search,
  MapPin,
  ChevronRight,
  Star,
  Clock,
  ShoppingBag,
  Utensils,
  Shirt,
  Sparkles,
  ShoppingCart,
  Smartphone,
  Pill,
  MoreHorizontal,
} from 'lucide-react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { Store, StoreCategory } from '@/types';



const categories: { key: StoreCategory; icon: typeof Utensils; label: string; color: string }[] = [
  { key: 'restaurant', icon: Utensils, label: 'Restaurants', color: '#FF6B6B' },
  { key: 'clothing', icon: Shirt, label: 'Vêtements', color: '#4ECDC4' },
  { key: 'perfume', icon: Sparkles, label: 'Parfums', color: '#95E1D3' },
  { key: 'grocery', icon: ShoppingCart, label: 'Épicerie', color: '#F38181' },
  { key: 'electronics', icon: Smartphone, label: 'Électronique', color: '#AA96DA' },
  { key: 'pharmacy', icon: Pill, label: 'Pharmacie', color: '#FCBAD3' },
  { key: 'other', icon: MoreHorizontal, label: 'Autres', color: '#A8D8EA' },
];

const mockStores: Store[] = [
  {
    id: '1',
    name: 'Chez Mama',
    description: 'Cuisine ivoirienne authentique',
    category: 'restaurant',
    ownerId: 'm1',
    address: {
      id: 'a1',
      label: 'Principal',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
    rating: 4.8,
    reviewCount: 234,
    isOpen: true,
    openingHours: {},
    phone: '+2250123456789',
    minOrderAmount: 2000,
    deliveryFee: 500,
    deliveryTime: '25-35 min',
  },
  {
    id: '2',
    name: 'Fashion Hub',
    description: 'Mode tendance pour tous',
    category: 'clothing',
    ownerId: 'm2',
    address: {
      id: 'a2',
      label: 'Principal',
      street: 'Boulevard de la République',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.36,
      longitude: -4.008,
    },
    rating: 4.5,
    reviewCount: 128,
    isOpen: true,
    openingHours: {},
    phone: '+2250123456790',
    minOrderAmount: 5000,
    deliveryFee: 1000,
    deliveryTime: '45-60 min',
  },
  {
    id: '3',
    name: 'Épicerie Fine',
    description: 'Produits frais et bio',
    category: 'grocery',
    ownerId: 'm3',
    address: {
      id: 'a3',
      label: 'Principal',
      street: 'Avenue des Cocotiers',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.361,
      longitude: -4.009,
    },
    rating: 4.7,
    reviewCount: 312,
    isOpen: true,
    openingHours: {},
    phone: '+2250123456791',
    minOrderAmount: 3000,
    deliveryFee: 800,
    deliveryTime: '30-45 min',
  },
];

const banners = [
  {
    id: '1',
    title: 'Livraison gratuite',
    subtitle: 'Sur votre première commande',
    color: Colors.wine[500],
  },
  {
    id: '2',
    title: '-20% de réduction',
    subtitle: 'Sur les restaurants partenaires',
    color: Colors.yellow[500],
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

  const filteredStores = selectedCategory
    ? mockStores.filter((store) => store.category === selectedCategory)
    : mockStores;

  const renderStoreCard = ({ item }: { item: Store }) => (
    <TouchableOpacity
      style={[styles.storeCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => router.push(`/customer/store/${item.id}`)}
      activeOpacity={0.9}
    >
      <View style={styles.storeImageContainer}>
        <View style={[styles.storeImage, { backgroundColor: Colors.wine[100] }]}>
          <ShoppingBag size={40} color={Colors.wine[500]} />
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
            <Star size={14} fill={Colors.yellow[500]} color={Colors.yellow[500]} />
            <Text style={[styles.rating, { color: colors.text }]}>{item.rating}</Text>
            <Text style={[styles.reviewCount, { color: colors.textMuted }]}>({item.reviewCount})</Text>
          </View>
          
          <View style={styles.deliveryInfo}>
            <Clock size={14} color={colors.textMuted} />
            <Text style={[styles.deliveryTime, { color: colors.textSecondary }]}>
              {item.deliveryTime}
            </Text>
          </View>
        </View>
        
        <View style={styles.deliveryFee}>
          <MapPin size={14} color={colors.textMuted} />
          <Text style={[styles.deliveryFeeText, { color: colors.textSecondary }]}>
            Livraison à {item.deliveryFee} FCFA
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.header, { backgroundColor: Colors.wine[500] }]}>
          <View style={styles.locationContainer}>
            <MapPin size={20} color="#FFFFFF" />
            <Text style={styles.locationText} numberOfLines={1}>
              {user?.address?.street || 'Abidjan, Côte d\'Ivoire'}
            </Text>
            <ChevronRight size={20} color="#FFFFFF" />
          </View>

          <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
            <Search size={20} color={colors.textMuted} />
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
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.bannersContainer}
        >
          {banners.map((banner) => (
            <TouchableOpacity
              key={banner.id}
              style={[styles.banner, { backgroundColor: banner.color }]}
            >
              <Text style={styles.bannerTitle}>{banner.title}</Text>
              <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Catégories</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            <TouchableOpacity
              style={[
                styles.categoryCard,
                {
                  backgroundColor: selectedCategory === null ? Colors.wine[500] : colors.card,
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
              const Icon = category.icon;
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
          <FlatList
            data={filteredStores}
            renderItem={renderStoreCard}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            contentContainerStyle={styles.storesList}
          />
        </View>

        <TouchableOpacity
          style={[styles.customRequestCard, { backgroundColor: Colors.wine[500] }]}
          onPress={() => router.push('/customer/custom-request')}
        >
          <View style={styles.customRequestContent}>
            <Text style={styles.customRequestTitle}>Demande personnalisée</Text>
            <Text style={styles.customRequestSubtitle}>
              Décrivez ce que vous cherchez et on s\'occupe du reste
            </Text>
          </View>
          <View style={styles.customRequestIcon}>
            <ShoppingBag size={32} color={Colors.wine[500]} />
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
