export type UserRole = 'customer' | 'merchant' | 'driver' | 'admin';

export interface WalletTransaction {
  id: string;
  userId: string;
  type: 'deposit' | 'withdraw' | 'commission' | 'payment' | 'refund';
  amount: number;
  method: 'momo' | 'stripe' | 'paypal' | 'cash';
  status: 'pending' | 'completed' | 'failed';
  reference?: string;
  date: Date;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  name: string;
  photoUrl?: string;
  role: UserRole;
  storeId?: string;
  address?: Address;
  createdAt: Date;
  isVerified: boolean;
  balance?: number;
  currency?: 'FCFA';
  notificationTokens?: string[];
  securityQuestions?: string[];
  securityAnswers?: string[];
}


export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  country: string;
  postalCode?: string;
  latitude: number;
  longitude: number;
}

export type StoreCategory = 
  | 'restaurant' 
  | 'clothing' 
  | 'perfume' 
  | 'grocery' 
  | 'electronics' 
  | 'pharmacy' 
  | 'other';

export interface Store {
  id: string;
  name: string;
  description: string;
  category: StoreCategory;
  ownerId: string;
  logoUrl?: string;
  bannerUrl?: string;
  address: Address;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  openingHours: OpeningHours;
  phone: string;
  email?: string;
  minOrderAmount: number;
  deliveryFee: number;
  deliveryTime: string;
}

export interface OpeningHours {
  [key: string]: { open: string; close: string } | null;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  category: string;
  isAvailable: boolean;
  isFeatured: boolean;
  preparationTime?: number;
  options?: ProductOption[];
  rating: number;
  reviewCount: number;
}

export interface ProductOption {
  id: string;
  name: string;
  choices: OptionChoice[];
  required: boolean;
  multiple: boolean;
}

export interface OptionChoice {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedOptions: SelectedOption[];
  notes?: string;
}

export interface SelectedOption {
  optionId: string;
  choiceIds: string[];
}

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'picked_up' 
  | 'in_delivery' 
  | 'delivered' 
  | 'cancelled';

export type OrderType = 'classic' | 'custom';

export interface Order {
  id: string;
  customerId: string;
  storeId?: string;
  driverId?: string;
  type: OrderType;
  status: OrderStatus;
  items: CartItem[];
  customRequest?: CustomRequest;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'failed';
  deliveryAddress: Address;
  pickupAddress?: Address;
  estimatedDeliveryTime?: Date;
  actualDeliveryTime?: Date;
  notes?: string;
  rating?: Rating;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomRequest {
  description: string;
  budget: number;
  category: string;
  images?: string[];
}

export type PaymentMethod = 'mobile_money' | 'cash_on_delivery' | 'card' | 'wallet';

export interface FedaPayTransaction {
  id: string;
  amount: number;
  currency: string;
  customer: {
    email: string;
    firstname: string;
    lastname: string;
  };
  description: string;
  reference: string;
  callback_url: string;
  items?: {
    name: string;
    quantity: number;
    unit_price: number;
  }[];
}

export interface Rating {
  id: string;
  orderId: string;
  customerId: string;
  targetId: string;
  targetType: 'store' | 'driver' | 'product';
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface Driver {
  id: string;
  userId: string;
  vehicleType: string;
  vehiclePlate: string;
  licenseNumber: string;
  isAvailable: boolean;
  currentLocation?: Location;
  rating: number;
  totalDeliveries: number;
  earnings: number;
  documents: DriverDocuments;
}

export interface DriverDocuments {
  idCardUrl?: string;
  licenseUrl?: string;
  insuranceUrl?: string;
}

export interface Location {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderType: 'customer' | 'driver' | 'merchant' | 'system';
  content: string;
  type: 'text' | 'image' | 'location';
  createdAt: Date;
  isRead: boolean;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order' | 'promo' | 'system' | 'chat';
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: Date;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscount?: number;
  validFrom: Date;
  validUntil: Date;
  usageLimit?: number;
  usageCount: number;
}
