import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@/components/icons';
import { useTheme } from '@/contexts/ThemeContext';
import { Colors } from '@/theme';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ordersApi } from '@/services/api';
import type { Order, OrderStatus } from '@/types';

const statusSteps: { status: OrderStatus; label: string }[] = [
  { status: 'pending', label: 'Commande reçue' },
  { status: 'confirmed', label: 'Confirmée' },
  { status: 'preparing', label: 'En préparation' },
  { status: 'ready', label: 'Prête' },
  { status: 'picked_up', label: 'Récupérée' },
  { status: 'in_delivery', label: 'En livraison' },
  { status: 'delivered', label: 'Livrée' },
];

const getStatusColor = (status: OrderStatus): string => {
  switch (status) {
    case 'pending':
      return Colors.systemGray[500];
    case 'confirmed':
    case 'preparing':
    case 'ready':
      return Colors.blue[400];
    case 'picked_up':
    case 'in_delivery':
      return Colors.blue[500];
    case 'delivered':
      return Colors.green[500];
    case 'cancelled':
      return '#EF4444';
    default:
      return Colors.green[400];
  }
};

export default function OrderDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [id]);

  const loadOrder = async () => {
    setIsLoading(true);
    const data = await ordersApi.getById(id);
    setOrder(data);
    setIsLoading(false);
  };

  const getCurrentStepIndex = () => {
    if (!order) return -1;
    return statusSteps.findIndex((s) => s.status === order.status);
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

  const currentStepIndex = getCurrentStepIndex();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={24} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Commande</Text>
          <Text style={[styles.orderId, { color: colors.textSecondary }]}>{order.id}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={[styles.statusCard, { backgroundColor: Colors.blue[500] }]}>
          <View style={styles.statusHeader}>
            <Icon name="Package" size={24} color="#FFFFFF" />
            <Text style={styles.statusTitle}>
              {order.status === 'delivered'
                ? 'Commande livrée'
                : order.status === 'in_delivery'
                ? 'En cours de livraison'
                : 'Commande en cours'}
            </Text>
          </View>
          <Text style={styles.statusSubtitle}>
            {order.status === 'delivered'
              ? 'Votre commande a été livrée avec succès'
              : 'Nous vous notifierons des mises à jour'}
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Suivi de commande</Text>
          <View style={styles.timeline}>
            {statusSteps.map((step, index) => {
              const isCompleted = index <= currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <View key={step.status} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View
                      style={[
                        styles.timelineDot,
                        {
                          backgroundColor: isCompleted
                            ? Colors.green[500]
                            : colors.border,
                        },
                      ]}
                    >
                      {isCompleted && <Icon name="Check" size={12} color="#FFFFFF" />}
                      {!isCompleted && <Icon name="Circle" size={12} color={colors.textMuted} />}
                    </View>
                    {index < statusSteps.length - 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          {
                            backgroundColor:
                              index < currentStepIndex
                                ? Colors.green[500]
                                : colors.border,
                          },
                        ]}
                      />
                    )}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text
                      style={[
                        styles.timelineLabel,
                        {
                          color: isCompleted ? colors.text : colors.textMuted,
                          fontWeight: isCurrent ? '700' : '500',
                        },
                      ]}
                    >
                      {step.label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Détails de la commande</Text>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Sous-total
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {order.subtotal.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Livraison
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {order.deliveryFee.toLocaleString()} FCFA
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Frais de service
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {order.serviceFee.toLocaleString()} FCFA
            </Text>
          </View>
          {order.discount > 0 && (
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: Colors.green[500] }]}>
                Remise
              </Text>
              <Text style={[styles.detailValue, { color: Colors.green[500] }]}>
                -{order.discount.toLocaleString()} FCFA
              </Text>
            </View>
          )}
          <View style={[styles.detailRow, styles.totalRow]}>
            <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: Colors.blue[500] }]}>
              {order.total.toLocaleString()} FCFA
            </Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Adresse de livraison</Text>
          <View style={styles.addressRow}>
            <Icon name="MapPin" size={18} color={colors.textMuted} />
            <Text style={[styles.addressText, { color: colors.textSecondary }]}>
              {order.deliveryAddress.street}, {order.deliveryAddress.city}
            </Text>
          </View>
          <View style={styles.addressRow}>
            <Icon name="Clock" size={18} color={colors.textMuted} />
            <Text style={[styles.addressText, { color: colors.textSecondary }]}>
              Livraison estimée: {order.estimatedDeliveryTime?.toLocaleTimeString() || '30-45 min'}
            </Text>
          </View>
        </View>

        {(order.status === 'in_delivery' || order.status === 'picked_up') && (
          <View style={styles.driverActions}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.blue[500] }]}
              onPress={() => router.push(`/customer/track/${order.id}`)}
            >
              <Icon name="MapPin" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Suivre le livreur</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: Colors.green[500] }]}
              onPress={() => router.push(`/customer/chat/${order.id}`)}
            >
              <Icon name="MessageCircle" size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Contacter</Text>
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
  orderId: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
  },
  statusCard: {
    margin: 16,
    padding: 20,
    borderRadius: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statusSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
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
  timeline: {
    gap: 0,
  },
  timelineItem: {
    flexDirection: 'row',
    gap: 16,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 24,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineLine: {
    width: 2,
    flex: 1,
    marginVertical: 4,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 20,
  },
  timelineLabel: {
    fontSize: 14,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
  },
  detailValue: {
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
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    flex: 1,
  },
  driverActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
