import { Ionicons } from '@expo/vector-icons';
import React from 'react';

type IconName = 
  | 'Home' | 'Package' | 'ShoppingBag' | 'BarChart3' | 'User' | 'MapPin' | 'Wallet' | 'Search'
  | 'ClipboardList' | 'Mail' | 'Lock' | 'Phone' | 'Eye' | 'EyeOff' | 'ArrowLeft' | 'Store' 
  | 'Truck' | 'Minus' | 'Plus' | 'Trash2' | 'ArrowRight' | 'Check' | 'X' | 'Star' 
  | 'Navigation' | 'MessageCircle' | 'Clock' | 'Filter' | 'Tag' | 'MoreHorizontal'
  | 'ChevronRight' | 'Info' | 'Circle' | 'Edit2';

const iconMap: Record<IconName, any> = {
  Home: 'home-outline',
  Package: 'cube-outline',
  ShoppingBag: 'bag-handle-outline',
  BarChart3: 'bar-chart-outline',
  User: 'person-outline',
  MapPin: 'location-outline',
  Wallet: 'wallet-outline',
  Search: 'search-outline',
  ClipboardList: 'list-outline',
  Mail: 'mail-outline',
  Lock: 'lock-closed-outline',
  Phone: 'call-outline',
  Eye: 'eye-outline',
  EyeOff: 'eye-off-outline',
  ArrowLeft: 'arrow-back-outline',
  Store: 'storefront-outline',
  Truck: 'truck-outline',
  Minus: 'remove-outline',
  Plus: 'add-outline',
  Trash2: 'trash-outline',
  ArrowRight: 'arrow-forward-outline',
  Check: 'checkmark-outline',
  X: 'close-outline',
  Star: 'star-outline',
  Navigation: 'navigate-outline',
  MessageCircle: 'chatbubble-outline',
  Clock: 'time-outline',
  Filter: 'filter-outline',
  Tag: 'pricetag-outline',
  MoreHorizontal: 'ellipsis-horizontal-outline',
  ChevronRight: 'chevron-forward-outline',
  Info: 'information-circle-outline',
  Circle: 'radio-button-off-outline',
  Edit2: 'create-outline',
};

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

export function Icon({ name, size = 24, color = '#000' }: IconProps) {
  const iconName = iconMap[name];
  return <Ionicons name={iconName} size={size} color={color} />;
}

export default Icon;

