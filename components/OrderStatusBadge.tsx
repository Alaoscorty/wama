import React from 'react';
import { View, Text } from 'react-native';
import { Icon } from './icons';
import { Colors } from '@/theme/colors';
import type { OrderStatus } from '@/types';

interface Props {
  status: OrderStatus;
  size?: 'sm' | 'md' | 'lg';
}

const statusConfig: Record<OrderStatus, { label: string; color: string; icon: string }> = {
  pending: { label: 'En attente', color: Colors.yellow[500], icon: 'Clock' },
  confirmed: { label: 'Confirmée', color: Colors.blue[500], icon: 'CheckCircle' },
  preparing: { label: 'En préparation', color: Colors.orange[500], icon: 'Clock' },
  ready: { label: 'Prête', color: Colors.green[500], icon: 'Package' },
  picked_up: { label: 'Récupérée', color: Colors.orange[500], icon: 'Truck' },
  in_delivery: { label: 'Livraison', color: Colors.indigo[500], icon: 'Navigation' },
  delivered: { label: 'Livrée', color: Colors.green[600], icon: 'Check' },
  cancelled: { label: 'Annulée', color: Colors.red[500], icon: 'XCircle' },
};

export const OrderStatusBadge: React.FC<Props> = ({ status, size = 'md' }) => {
  const config = statusConfig[status] || statusConfig.cancelled;
  const fontSize = size === 'sm' ? 10 : size === 'md' ? 12 : 14;
  const padding = size === 'sm' ? 4 : size === 'md' ? 6 : 8;

  return (
    <View style={[
      {
        paddingHorizontal: padding * 1.5,
        paddingVertical: padding,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
      },
      { backgroundColor: `${config.color}20`, borderWidth: 1, borderColor: `${config.color}40` }
    ]}>
      <Icon name={config.icon as any} size={fontSize + 2} color={config.color} />
      <Text style={{ color: config.color, fontSize, fontWeight: '600' }}>
        {config.label}
      </Text>
    </View>
  );
};

