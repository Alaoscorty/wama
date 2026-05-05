import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ordersApi } from '@/services/api';
import type { Order, OrderStatus } from '@/types';

const statusFlow: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready'];

const statusLabels: Record<OrderStatus, string> = {
  pending: 'Nouvelle commande',
  confirmed: 'Confirmée',
  preparing: 'En préparation',
  ready: 'Prête pour livraison',
  picked_up: 'Récupérée',
  in_delivery: 'En livraison',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

const statusColors: Record<OrderStatus, string> = {
  pending: Colors.systemGray[500],
  confirmed: Colors.blue[400],
  preparing: Colors.blue[500],
  ready: Colors.green[500],
  picked_up: Colors.green[500],
  in_delivery: Colors.green[500],
  delivered: Colors.green[500],
  cancelled: '#EF4444',
};

export default function MerchantOrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const loadOrder = async () => {
    setIsLoading(true);
    const data = await ordersApi.getById(id);
    setOrder(data);
    setIsLoading(false);
  };

  const handleUpdateStatus = async (newStatus: OrderStatus) => {
    try {
      await ordersApi.updateStatus(id, newStatus);
      loadOrder();
} catch {
      Alert.alert('Erreur', 'Impossible de mettre à jour le statut');
    }
  };

  const getNextStatus = (): OrderStatus | null => {
    if (!order) return null;
    const currentIndex = statusFlow.indexOf(order.status);
    if (currentIndex < statusFlow.length - 1) {
      return statusFlow[currentIndex + 1];
    }
    return null;
  };

  if (isLoading || !order) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.text }}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const nextStatus = getNextStatus();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Commande {order.id}
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {new Date(order.createdAt).toLocaleString('fr-FR')}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.statusCard, { backgroundColor: statusColors[order.status] }]}>
          <View style={styles.statusHeader}>
            <Icon name="Package" size={24} color="#FFFFFF" />
            <Text style={styles.statusTitle}>{statusLabels[order.status]}</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Client
          </Text>
          <View style={styles.customerRow}>
            <View style={[styles.customerAvatar, { backgroundColor: Colors.blue[100] }]}>
              <Icon name="User" size={24} color={Colors.blue[500]} />
            </View>
            <View style={styles.customerInfo}>
              <Text style={[styles.customerName, { color: colors.text }]}>
                Jean Dupont
              </Text>
              <Text style={[styles.customerPhone, { color: colors.textSecondary }]}>
                +225 01 23 45 67 89
              </Text>
            </View>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}>
              <Icon name="Phone" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Articles
          </Text>
          {order.items.length > 0 ? (
            order.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemQuantity}>
                  <Text style={[styles.quantityText, { color: colors.text }]}>
                    {item.quantity}x
                  </Text>
                </View>
                <View style={styles.itemInfo}>
                  <Text style={[styles.itemName, { color: colors.text }]}>
                    {item.product.name}
                  </Text>
                  {item.selectedOptions.length > 0 && (
                    <Text style={[styles.itemOptions, { color: colors.textSecondary }]}>
                      {item.selectedOptions.map((o) => o.choiceIds.join(', ')).join('; ')}
                    </Text>
                  )}
                  {item.notes && (
                    <Text style={[styles.itemNotes, { color: colors.textMuted }]}>
                      Note: {item.notes}
                    </Text>
                  )}
                </View>
                <Text style={[styles.itemPrice, { color: Colors.blue[500] }]}>
                  {(item.product.price * item.quantity).toLocaleString()} FCFA
                </Text>
              </View>
            ))
          ) : (
            <View style={styles.customRequestBox}>
              <Text style={[styles.customRequestTitle, { color: colors.text }]}>
                Demande personnalisée
              </Text>
              {order.customRequest && (
                <>
                  <Text style={[styles.customRequestDesc, { color: colors.textSecondary }]}>
                    {order.customRequest.description}
                  </Text>
                  <Text style={[styles.customRequestBudget, { color: Colors.blue[500] }]}>
                    Budget: {order.customRequest.budget.toLocaleString()} FCFA
                  </Text>
                </>
              )}
            </View>
          )}
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Récapitulatif
          </Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Sous-total
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {order.subtotal.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Livraison
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {order.deliveryFee.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>
              Frais de service
            </Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {order.serviceFee.toLocaleString()} FCFA
            </Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: Colors.green[500] }]}>
                Remise
              </Text>
              <Text style={[styles.summaryValue, { color: Colors.green[500] }]}>
                -{order.discount.toLocaleString()} FCFA
              </Text>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: Colors.blue[500] }]}>
              {order.total.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Adresse de livraison
          </Text>
          <View style={styles.addressRow}>
            <Icon name="MapPin" size={18} color={colors.textMuted} />
            <Text style={[styles.addressText, { color: colors.textSecondary }]}>
              {order.deliveryAddress.street}, {order.deliveryAddress.city}
            </Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Paiement
          </Text>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>
              Méthode
            </Text>
            <Text style={[styles.paymentValue, { color: colors.text }]}>
              {order.paymentMethod === 'mobile_money'
                ? 'Mobile Money'
                : order.paymentMethod === 'cash_on_delivery'
                ? 'Paiement à la livraison'
                : order.paymentMethod === 'card'
                ? 'Carte bancaire'
                : 'Portefeuille'}
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>
              Statut
            </Text>
            <View
              style={[
                styles.paymentStatus,
                {
                  backgroundColor:
                    order.paymentStatus === 'paid'
                      ? `${Colors.green[500]}20`
                      : `${Colors.systemGray[500]}20`,
                },
              ]}
            >
              <Text
                style={[
                  styles.paymentStatusText,
                  {
                    color:
                      order.paymentStatus === 'paid'
                        ? Colors.green[500]
                        : Colors.systemGray[500],
                  },
                ]}
              >
                {order.paymentStatus === 'paid' ? 'Payé' : 'En attente'}
              </Text>
            </View>
          </View>
        </View>

        {order.status !== 'cancelled' && order.status !== 'delivered' && (
          <View style={styles.actionsContainer}>
            {nextStatus && (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: Colors.blue[500] }]}
                onPress={() => handleUpdateStatus(nextStatus)}
              >
                <Icon name="ChefHat" size={20} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>
                  {nextStatus === 'confirmed'
                    ? 'Confirmer la commande'
                    : nextStatus === 'preparing'
                    ? 'Commencer la préparation'
                    : 'Marquer comme prête'}
                </Text>
              </TouchableOpacity>
            )}
            {order.status === 'pending' && (
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: '#FEE2E2' }]}
                onPress={() => handleUpdateStatus('cancelled')}
              >
                <Icon name="X" size={20} color="#EF4444" />
                <Text style={styles.cancelButtonText}>Refuser la commande</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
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
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
  },
  statusCard: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  section: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  customerAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  customerPhone: {
    fontSize: 13,
    marginTop: 2,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  itemQuantity: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: Colors.blue[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
  },
  itemOptions: {
    fontSize: 13,
    marginTop: 2,
  },
  itemNotes: {
    fontSize: 12,
    marginTop: 2,
    fontStyle: 'italic',
  },
  itemPrice: {
    fontSize: 14,
    fontWeight: '700',
  },
  customRequestBox: {
    padding: 16,
    backgroundColor: Colors.blue[50],
    borderRadius: 12,
  },
  customRequestTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  customRequestDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  customRequestBudget: {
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
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addressText: {
    fontSize: 14,
    flex: 1,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  paymentLabel: {
    fontSize: 14,
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  paymentStatus: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  cancelButtonText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '600',
  },
});
