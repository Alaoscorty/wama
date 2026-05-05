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

const statusFlow: OrderStatus[] = ['confirmed', 'picked_up', 'in_delivery', 'delivered'];

const statusLabels: Record<OrderStatus, string> = {
  pending: 'En attente',
  confirmed: 'À récupérer',
  preparing: 'En préparation',
  ready: 'Prête',
  picked_up: 'Récupérée',
  in_delivery: 'En livraison',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

export default function DriverOrderDetailsScreen() {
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
      if (newStatus === 'delivered') {
        Alert.alert('Bravo !', 'Livraison terminée avec succès');
      }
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

  const getActionLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'picked_up':
        return 'Commande récupérée';
      case 'in_delivery':
        return 'Débuter la livraison';
      case 'delivered':
        return 'Confirmer la livraison';
      default:
        return 'Mettre à jour';
    }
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
  const earnings = Math.round(order.deliveryFee * 0.7);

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
            {statusLabels[order.status]}
          </Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.earningsCard, { backgroundColor: Colors.green[500] }]}>
          <Text style={styles.earningsLabel}>Vos gains</Text>
          <Text style={styles.earningsValue}>{earnings.toLocaleString()} FCFA</Text>
          <Text style={styles.earningsSub}>Livraison: {order.deliveryFee.toLocaleString()} FCFA</Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Chez le commerçant
          </Text>
          <View style={styles.locationRow}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.systemGray[100] }]}>
              <Icon name="Store" size={20} color={Colors.systemGray[500]} />
            </View>
            <View style={styles.locationInfo}>
              <Text style={[styles.locationName, { color: colors.text }]}>
                Chez Mama
              </Text>
              <Text style={[styles.locationAddress, { color: colors.textSecondary }]}>
                {order.pickupAddress?.street || 'Rue des Jardins, Abidjan'}
              </Text>
            </View>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.systemGray[500] }]}>
              <Icon name="Navigation" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <View style={styles.contactRow}>
            <TouchableOpacity style={[styles.contactBtn, { backgroundColor: Colors.blue[500] }]}>
              <Icon name="Phone" size={16} color="#FFFFFF" />
              <Text style={styles.contactBtnText}>Appeler</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Livraison chez
          </Text>
          <View style={styles.locationRow}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.green[100] }]}>
              <Icon name="User" size={20} color={Colors.green[500]} />
            </View>
            <View style={styles.locationInfo}>
              <Text style={[styles.locationName, { color: colors.text }]}>
                Jean Dupont
              </Text>
              <Text style={[styles.locationAddress, { color: colors.textSecondary }]}>
                {order.deliveryAddress.street}, {order.deliveryAddress.city}
              </Text>
            </View>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: Colors.green[500] }]}>
              <Icon name="Navigation" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <View style={styles.contactRow}>
            <TouchableOpacity style={[styles.contactBtn, { backgroundColor: Colors.blue[500] }]}>
              <Icon name="Phone" size={16} color="#FFFFFF" />
              <Text style={styles.contactBtnText}>Appeler client</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Détails de la commande
          </Text>
          {order.items.length > 0 ? (
            order.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <Text style={[styles.itemQuantity, { color: colors.textSecondary }]}>
                  {item.quantity}x
                </Text>
                <Text style={[styles.itemName, { color: colors.text }]}>
                  {item.product.name}
                </Text>
              </View>
            ))
          ) : order.customRequest ? (
            <View style={styles.customRequestBox}>
              <Text style={[styles.customRequestTitle, { color: colors.text }]}>
                Demande personnalisée
              </Text>
              <Text style={[styles.customRequestDesc, { color: colors.textSecondary }]}>
                {order.customRequest.description}
              </Text>
              <Text style={[styles.customRequestBudget, { color: Colors.blue[500] }]}>
                Budget max: {order.customRequest.budget.toLocaleString()} FCFA
              </Text>
            </View>
          ) : (
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Détails non disponibles
            </Text>
          )}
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
              {order.paymentMethod === 'cash_on_delivery'
                ? 'Paiement à la livraison'
                : 'Déjà payé'}
            </Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { color: colors.textSecondary }]}>
              À collecter
            </Text>
            <Text style={[styles.paymentValue, { color: Colors.blue[500] }]}>
              {order.paymentMethod === 'cash_on_delivery'
                ? `${order.total.toLocaleString()} FCFA`
                : '0 FCFA'}
            </Text>
          </View>
        </View>

        {order.notes && (
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Note du client
            </Text>
            <Text style={[styles.noteText, { color: colors.textSecondary }]}>
              {order.notes}
            </Text>
          </View>
        )}

        {nextStatus && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.blue[500] }]}
              onPress={() => handleUpdateStatus(nextStatus)}
            >
              <Icon name="Check" size={24} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>
                {getActionLabel(nextStatus)}
              </Text>
            </TouchableOpacity>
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
  earningsCard: {
    margin: 16,
    marginTop: 0,
    padding: 20,
    borderRadius: 16,
  },
  earningsLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  earningsValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 4,
  },
  earningsSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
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
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '600',
  },
  locationAddress: {
    fontSize: 13,
    marginTop: 2,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactRow: {
    marginTop: 12,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  contactBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemQuantity: {
    width: 40,
    fontSize: 14,
  },
  itemName: {
    flex: 1,
    fontSize: 14,
  },
  customRequestBox: {
    padding: 12,
    backgroundColor: Colors.blue[50],
    borderRadius: 8,
  },
  customRequestTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  customRequestDesc: {
    fontSize: 13,
    marginBottom: 4,
  },
  customRequestBudget: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 14,
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  noteText: {
    fontSize: 14,
    lineHeight: 20,
  },
  actionsContainer: {
    padding: 16,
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
});
