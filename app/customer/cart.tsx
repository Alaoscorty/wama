import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useCart } from '@/contexts/CartContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import type { CartItem } from '@/types';

export default function CartScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { items, subtotal, deliveryFee, serviceFee, total, updateQuantity, removeItem, loadCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initCart = async () => {
      try {
        setLoading(true);
        setError(null);
        await loadCart();
      } catch (err) {
        console.error('Cart loading error:', err);
        setError('Impossible de charger le panier. Veuillez rafraîchir.');
      } finally {
        setLoading(false);
      }
    };
    
    initCart();
  }, [loadCart]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Icon name="AlertCircle" size={48} color="#EF4444" />
          <Text style={[styles.emptyTitle, { color: colors.text, marginTop: 16 }]}>{error}</Text>
          <TouchableOpacity
            style={[styles.browseButton, { backgroundColor: colors.primary, marginTop: 24 }]}
            onPress={() => loadCart()}
          >
            <Text style={styles.browseButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.itemImage, { backgroundColor: Colors.blue[100] }]} />
      
      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: colors.text }]}>{item.product.name}</Text>
        <Text style={[styles.itemPrice, { color: Colors.blue[500] }]}>
          {item.product.price.toLocaleString()} FCFA
        </Text>
        
        <View style={styles.quantityContainer}>
          <TouchableOpacity 
            style={[styles.quantityButton, { backgroundColor: colors.input }]}
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
          >
            <Icon name="Minus" size={16} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.quantity, { color: colors.text }]}>{item.quantity}</Text>
          <TouchableOpacity 
            style={[styles.quantityButton, { backgroundColor: colors.input }]}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
          >
            <Icon name="Plus" size={16} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={() => removeItem(item.id)}
      >
        <Icon name="Trash2" size={20} color="#EF4444" />
      </TouchableOpacity>
    </View>
  );

  if (items.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIcon, { backgroundColor: Colors.blue[100] }]}>
            <Icon name="ShoppingBag" size={48} color={Colors.blue[500]} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Votre panier est vide</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Ajoutez des produits pour commencer
          </Text>
          <TouchableOpacity
            style={[styles.browseButton, { backgroundColor: Colors.blue[500] }]}
            onPress={() => router.push('/customer')}
          >
            <Text style={styles.browseButtonText}>Parcourir les boutiques</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Mon panier</Text>
        <Text style={[styles.itemCount, { color: colors.textSecondary }]}>
          {items.length} article{items.length > 1 ? 's' : ''}
        </Text>
      </View>

      <FlatList
        data={items}
        renderItem={renderCartItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.cartList}
      />

      <View style={[styles.summary, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Sous-total</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>
            {subtotal.toLocaleString()} FCFA
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Livraison</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>
            {deliveryFee.toLocaleString()} FCFA
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Frais de service</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>
            {serviceFee.toLocaleString()} FCFA
          </Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
          <Text style={[styles.totalValue, { color: Colors.blue[500] }]}>
            {total.toLocaleString()} FCFA
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.checkoutButton, { backgroundColor: Colors.blue[500] }]}
          onPress={() => router.push('/customer/checkout')}
        >
          <Text style={styles.checkoutButtonText}>Passer la commande</Text>
          <Icon name="ArrowRight" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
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
  itemCount: {
    fontSize: 14,
    marginTop: 4,
  },
  cartList: {
    padding: 16,
    gap: 12,
  },
  cartItem: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quantityButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantity: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 24,
    textAlign: 'center',
  },
  removeButton: {
    padding: 4,
  },
  summary: {
    padding: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  browseButton: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
