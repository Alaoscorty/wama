import { Ionicons } from '@expo/vector-icons';
import React from 'react';

export type IconName = 
  | 'Home' | 'Package' | 'ShoppingBag' | 'BarChart3' | 'User' | 'MapPin' | 'Wallet' | 'Search'
  | 'ClipboardList' | 'Mail' | 'Lock' | 'Phone' | 'Eye' | 'EyeOff' | 'ArrowLeft' | 'Store' 
  | 'Truck' | 'Minus' | 'Plus' | 'Trash2' | 'ArrowRight' | 'Check' | 'X' | 'Star' 
  | 'Navigation' | 'MessageCircle' | 'Clock' | 'Filter' | 'Tag' | 'MoreHorizontal'
  | 'ChevronRight' | 'Info' | 'Circle' | 'Edit2' | 'Edit' | 'HelpCircle' | 'AlertCircle'
  | 'Camera' | 'Send' | 'Heart' | 'Share2' | 'LogOut' | 'Moon' | 'Globe' | 'Award' | 'Power' 
  | 'TrendingUp' | 'TrendingDown' | 'DollarSign' | 'Users' 
  | 'Sparkles' | 'Database'
  | 'ShoppingCart' | 'Smartphone' | 'Pill' | 'Utensils' | 'Shirt' | 'ChefHat'
  | 'CreditCard' | 'Bell' | 'FileText';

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
  // ✅ Fix warning Ionicons : 'truck-outline' → 'car-outline' valide
  Truck: 'car-outline',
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
  Edit: 'pencil-outline',
  HelpCircle: 'help-circle-outline',
  AlertCircle: 'alert-circle-outline',
  Camera: 'camera-outline',
  Send: 'send-outline',
  Heart: 'heart-outline',
  Share2: 'share-social-outline',
  LogOut: 'log-out-outline',
  Moon: 'moon-outline',
  Globe: 'globe-outline',
  Award: 'trophy-outline',
  Power: 'power-outline',
  TrendingUp: 'trending-up-outline',
  TrendingDown: 'trending-down-outline',
  DollarSign: 'cash-outline',
  Users: 'people-outline',
  ShoppingCart: 'cart-outline',
  Smartphone: 'phone-portrait-outline',
  Pill: 'medkit-outline',
  Utensils: 'restaurant-outline',
  Shirt: 'shirt-outline',
  Sparkles: 'sparkles-outline',
  Database: 'server-outline',
  ChefHat: 'restaurant-outline',
  CreditCard: 'card-outline',
  Bell: 'notifications-outline',
  FileText: 'document-text-outline',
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
