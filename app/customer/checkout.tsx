import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { useCart } from '@/contexts/CartContext';
import { Colors } from '@/theme';
import { useRouter } from 'expo-router';
import { ordersService } from '@/services/orders';
import { useAuth } from '@/contexts/AuthContext';
import { fedaPayService, useFedaPayCheckout } from '@/services/fedapay';
import type { PaymentMethod } from '@/types';
import type { IconName } from '@/components/icons';

const paymentMethods: { key: PaymentMethod; label: string; icon: IconName }[] = [
{ key: 'mobile_money', label: 'Mobile Money', icon: 'Wallet' },
{ key: 'cash_on_delivery', label: 'Paiement à la livraison', icon: 'Tag' },
{ key: 'card', label: 'Carte bancaire', icon: 'Wallet' },
];

export default function CheckoutScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { items, subtotal, deliveryFee, serviceFee, total, clearCart } = useCart();
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('mobile_money');
  const [promoCode, setPromoCode] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address?.street || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPaymentWebview, setShowPaymentWebview] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const { handleNavigationStateChange } = useFedaPayCheckout(
    (transactionId) => {
      setShowPaymentWebview(false);
      handlePlaceOrder(true, transactionId);
    },
    () => {
      setShowPaymentWebview(false);
      Alert.alert('Annulé', 'Paiement annulé');
    }
  );

  const handleApplyPromo = () => {
    if (!promoCode) return;
    setIsApplyingPromo(true);
    setTimeout(() => {
      setIsApplyingPromo(false);
      Alert.alert('Code promo', 'Code promo appliqué avec succès !');
    }, 1000);
  };

  const handlePlaceOrder = async (paymentConfirmed = false, transactionId?: string) => {
    if (!items || items.length === 0) {
      Alert.alert('Erreur', 'Votre panier est vide');
      return;
    }
    
    if (!deliveryAddress || deliveryAddress.trim().length === 0) {
      Alert.alert('Erreur', 'Veuillez entrer une adresse de livraison');
      return;
    }

    if (selectedPayment !== 'cash_on_delivery' && !paymentConfirmed) {
      // Init FedaPay checkout
      try {
        const transaction = {
          id: 'ORD' + Date.now(),
          amount: Math.round(total),
          currency: 'XOF',
          customer: {
            email: user?.email || 'client@example.com',
            firstname: user?.name?.split(' ')[0] || 'Client',
            lastname: user?.name?.split(' ').slice(1).join(' ') || 'Anonyme',
          },
          description: 'Commande Wama Delivery',
          reference: 'ORD' + Date.now(),
          callback_url: 'wama://payment/callback',
          items: items.map(item => ({
            name: item.product.name,
            quantity: item.quantity,
            unit_price: Math.round(item.product.price),
          })),
        };
        const paymentUrl = fedaPayService.createCheckoutUrl(transaction);
        setPaymentUrl(paymentUrl);
        setShowPaymentWebview(true);
      } catch (error) {
        console.error('Payment initialization error:', error);
        Alert.alert('Erreur', 'Impossible d\'initialiser le paiement');
      }
      return;
    }

    setIsSubmitting(true);
    try {
      const firstItem = items[0];
      const orderId = await ordersService.createOrder(
        user?.id || 'guest',
        items,
        {
          id: 'addr_' + Date.now(),
          label: 'Livraison',
          street: deliveryAddress,
          city: 'Abidjan',
          country: "Côte d'Ivoire",
          latitude: 5.36,
          longitude: -4.008,
        },
        selectedPayment,
        firstItem?.product.storeId
      );

      if (!orderId) {
        throw new Error('Order creation failed');
      }

      clearCart();
      Alert.alert(
        'Commande confirmée !',
        'Votre commande a été passée avec succès.',
        [{ text: 'OK', onPress: () => router.replace('/customer/orders') }]
      );
    } catch (error) {
      console.error('Order placement error:', error);
      Alert.alert('Erreur', 'Impossible de passer la commande. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Validation de la commande
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Icon name="MapPin" size={20} color={Colors.blue[500]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Adresse de livraison
            </Text>
          </View>
          <TextInput
            style={[
              styles.addressInput,
              { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
            ]}
            placeholder="Entrez votre adresse complète"
            placeholderTextColor={colors.textMuted}
            value={deliveryAddress}
            onChangeText={setDeliveryAddress}
            multiline
            numberOfLines={2}
          />
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Icon name="Wallet" size={20} color={Colors.blue[500]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Mode de paiement
            </Text>
          </View>
          {paymentMethods.map((method) => {
            const iconName = method.icon;
            const isSelected = selectedPayment === method.key;
            return (
              <TouchableOpacity
                key={method.key}
                style={[
                  styles.paymentOption,
                  isSelected && { backgroundColor: `${Colors.blue[500]}10` },
                ]}
                onPress={() => setSelectedPayment(method.key)}
              >
                <View style={styles.paymentLeft}>
                  <View
                    style={[
                      styles.paymentIcon,
                      { backgroundColor: isSelected ? Colors.blue[500] : colors.input },
                    ]}
                  >
                    <Icon name={iconName} size={20} color={isSelected ? '#FFFFFF' : colors.textMuted} />
                  </View>
                  <Text
                    style={[
                      styles.paymentLabel,
                      { color: isSelected ? Colors.blue[500] : colors.text },
                    ]}
                  >
                    {method.label}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radioButton,
                    {
                      borderColor: isSelected ? Colors.blue[500] : colors.border,
                      backgroundColor: isSelected ? Colors.blue[500] : 'transparent',
                    },
                  ]}
                >
                  {isSelected && <Icon name="Check" size={14} color="#FFFFFF" />}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.sectionHeader}>
            <Icon name="Tag" size={20} color={Colors.blue[500]} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Code promo
            </Text>
          </View>
          <View style={styles.promoContainer}>
            <TextInput
              style={[
                styles.promoInput,
                { backgroundColor: colors.input, borderColor: colors.border, color: colors.text },
              ]}
              placeholder="Entrez votre code"
              placeholderTextColor={colors.textMuted}
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
            />
            <TouchableOpacity
              style={[
                styles.promoButton,
                { backgroundColor: promoCode ? Colors.blue[500] : colors.textMuted },
              ]}
              onPress={handleApplyPromo}
              disabled={!promoCode || isApplyingPromo}
            >
              <Text style={styles.promoButtonText}>
                {isApplyingPromo ? '...' : 'Appliquer'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 16 }]}>
            Récapitulatif
          </Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Sous-total
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {subtotal.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Livraison
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {deliveryFee.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Frais de service
            </Text>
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
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.footerTotal}>
          <Text style={[styles.footerTotalLabel, { color: colors.textSecondary }]}>
            Total à payer
          </Text>
          <Text style={[styles.footerTotalValue, { color: colors.text }]}>
            {total.toLocaleString()} FCFA
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            { backgroundColor: isSubmitting ? colors.textMuted : Colors.blue[500] },
          ]}
          onPress={() => handlePlaceOrder()}
          disabled={isSubmitting}
        >
          <Text style={styles.placeOrderText}>
            {isSubmitting ? 'Traitement...' : 'Commander'}
          </Text>
          <Icon name="ChevronRight" size={20} color="#FFFFFF" />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  addressInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
    minHeight: 60,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderRadius: 12,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  paymentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  paymentLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  radioButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  promoContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  promoInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
  },
  promoButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    justifyContent: 'center',
  },
  promoButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    gap: 16,
  },
  footerTotal: {
    flex: 1,
  },
  footerTotalLabel: {
    fontSize: 12,
  },
  footerTotalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  placeOrderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
