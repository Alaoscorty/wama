import type {
  Store,
  Product,
  Order,
  CartItem,
  CustomRequest,
  UserRole,
  OrderStatus,
} from '@/types';

const API_DELAY = 500;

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
    openingHours: {
      monday: { open: '08:00', close: '22:00' },
      tuesday: { open: '08:00', close: '22:00' },
      wednesday: { open: '08:00', close: '22:00' },
      thursday: { open: '08:00', close: '22:00' },
      friday: { open: '08:00', close: '23:00' },
      saturday: { open: '09:00', close: '23:00' },
      sunday: { open: '09:00', close: '21:00' },
    },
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

const mockProducts: Product[] = [
  {
    id: '1',
    storeId: '1',
    name: 'Poulet braisé',
    description: 'Poulet braisé mariné aux épices locales, servi avec alloco et piment',
    price: 5000,
    category: 'Plats',
    isAvailable: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 156,
    preparationTime: 20,
    options: [
      {
        id: 'opt1',
        name: 'Accompagnement',
        required: true,
        multiple: false,
        choices: [
          { id: 'c1', name: 'Alloco', price: 0 },
          { id: 'c2', name: 'Attiéké', price: 0 },
          { id: 'c3', name: 'Riz', price: 200 },
        ],
      },
      {
        id: 'opt2',
        name: 'Suppléments',
        required: false,
        multiple: true,
        choices: [
          { id: 'c4', name: 'Extra piment', price: 0 },
          { id: 'c5', name: 'Boisson', price: 500 },
        ],
      },
    ],
  },
  {
    id: '2',
    storeId: '1',
    name: 'Attiéké poisson',
    description: 'Attiéké frais avec poisson braisé et sauce oignon-piment',
    price: 3500,
    category: 'Plats',
    isAvailable: true,
    isFeatured: true,
    rating: 4.6,
    reviewCount: 89,
    preparationTime: 15,
  },
  {
    id: '3',
    storeId: '1',
    name: 'Garba',
    description: 'Attiéké avec thon, oignons frais et huile de palme',
    price: 2000,
    category: 'Plats',
    isAvailable: true,
    isFeatured: false,
    rating: 4.5,
    reviewCount: 234,
    preparationTime: 10,
  },
  {
    id: '4',
    storeId: '1',
    name: 'Choukouya',
    description: 'Viande de bœuf séchée et grillée aux épices',
    price: 4000,
    category: 'Plats',
    isAvailable: true,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 67,
    preparationTime: 15,
  },
  {
    id: '5',
    storeId: '2',
    name: 'Robe élégante',
    description: 'Robe de soirée moderne, taille ajustable',
    price: 25000,
    originalPrice: 30000,
    category: 'Robes',
    isAvailable: true,
    isFeatured: true,
    rating: 4.5,
    reviewCount: 45,
  },
  {
    id: '6',
    storeId: '2',
    name: 'Chemise premium',
    description: 'Chemise en coton haute qualité',
    price: 15000,
    category: 'Chemises',
    isAvailable: true,
    isFeatured: false,
    rating: 4.3,
    reviewCount: 28,
  },
  {
    id: '7',
    storeId: '3',
    name: 'Panier fruits bio',
    description: 'Sélection de fruits frais de saison',
    price: 8000,
    category: 'Fruits',
    isAvailable: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 89,
  },
  {
    id: '8',
    storeId: '3',
    name: 'Pack légumes',
    description: 'Assortiment de légumes frais du jour',
    price: 5000,
    category: 'Légumes',
    isAvailable: true,
    isFeatured: false,
    rating: 4.6,
    reviewCount: 56,
  },
];

const mockOrders: Order[] = [
  {
    id: 'ORD001',
    customerId: 'customer1',
    storeId: '1',
    driverId: 'driver1',
    type: 'classic',
    status: 'in_delivery',
    items: [],
    subtotal: 8500,
    deliveryFee: 500,
    serviceFee: 500,
    discount: 0,
    total: 9500,
    paymentMethod: 'mobile_money',
    paymentStatus: 'paid',
    deliveryAddress: {
      id: 'a1',
      label: 'Maison',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'ORD002',
    customerId: 'customer1',
    storeId: '2',
    type: 'classic',
    status: 'delivered',
    items: [],
    subtotal: 15000,
    deliveryFee: 1000,
    serviceFee: 800,
    discount: 1000,
    total: 15800,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'paid',
    deliveryAddress: {
      id: 'a1',
      label: 'Maison',
      street: 'Rue des Jardins',
      city: 'Abidjan',
      country: 'Côte d\'Ivoire',
      latitude: 5.359951,
      longitude: -4.008256,
    },
    createdAt: new Date(Date.now() - 86400000),
    updatedAt: new Date(Date.now() - 86400000),
  },
];

export const storesApi = {
  getAll: async (): Promise<Store[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockStores;
  },

  getById: async (id: string): Promise<Store | null> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockStores.find((s) => s.id === id) || null;
  },

  getByCategory: async (category: string): Promise<Store[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockStores.filter((s) => s.category === category);
  },

  getByOwner: async (ownerId: string): Promise<Store[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockStores.filter((s) => s.ownerId === ownerId);
  },

  create: async (store: Omit<Store, 'id'>): Promise<Store> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const newStore = { ...store, id: `store_${Date.now()}` };
    mockStores.push(newStore);
    return newStore;
  },

  update: async (id: string, updates: Partial<Store>): Promise<Store> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const index = mockStores.findIndex((s) => s.id === id);
    if (index === -1) throw new Error('Store not found');
    mockStores[index] = { ...mockStores[index], ...updates };
    return mockStores[index];
  },
};

export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockProducts;
  },

  getById: async (id: string): Promise<Product | null> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockProducts.find((p) => p.id === id) || null;
  },

  getByStore: async (storeId: string): Promise<Product[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockProducts.filter((p) => p.storeId === storeId);
  },

  create: async (product: Omit<Product, 'id'>): Promise<Product> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const newProduct = { ...product, id: `prod_${Date.now()}` };
    mockProducts.push(newProduct);
    return newProduct;
  },

  update: async (id: string, updates: Partial<Product>): Promise<Product> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const index = mockProducts.findIndex((p) => p.id === id);
    if (index === -1) throw new Error('Product not found');
    mockProducts[index] = { ...mockProducts[index], ...updates };
    return mockProducts[index];
  },

  delete: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const index = mockProducts.findIndex((p) => p.id === id);
    if (index !== -1) {
      mockProducts.splice(index, 1);
    }
  },
};

export const ordersApi = {
  getAll: async (): Promise<Order[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders;
  },

  getById: async (id: string): Promise<Order | null> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders.find((o) => o.id === id) || null;
  },

  getByCustomer: async (customerId: string): Promise<Order[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders.filter((o) => o.customerId === customerId);
  },

  getByStore: async (storeId: string): Promise<Order[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders.filter((o) => o.storeId === storeId);
  },

  getByDriver: async (driverId: string): Promise<Order[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders.filter((o) => o.driverId === driverId);
  },

  getAvailableForDriver: async (): Promise<Order[]> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    return mockOrders.filter((o) => o.status === 'pending' && !o.driverId);
  },

  create: async (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const newOrder: Order = {
      ...order,
      id: `ORD${String(mockOrders.length + 1).padStart(3, '0')}`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockOrders.push(newOrder);
    return newOrder;
  },

  updateStatus: async (id: string, status: OrderStatus): Promise<Order> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const index = mockOrders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error('Order not found');
    mockOrders[index] = { ...mockOrders[index], status, updatedAt: new Date() };
    return mockOrders[index];
  },

  assignDriver: async (id: string, driverId: string): Promise<Order> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const index = mockOrders.findIndex((o) => o.id === id);
    if (index === -1) throw new Error('Order not found');
    mockOrders[index] = {
      ...mockOrders[index],
      driverId,
      status: 'confirmed',
      updatedAt: new Date(),
    };
    return mockOrders[index];
  },
};

export const customRequestsApi = {
  create: async (request: CustomRequest, customerId: string): Promise<Order> => {
    await new Promise((resolve) => setTimeout(resolve, API_DELAY));
    const newOrder: Order = {
      id: `ORD${String(mockOrders.length + 1).padStart(3, '0')}`,
      customerId,
      type: 'custom',
      status: 'pending',
      items: [],
      customRequest: request,
      subtotal: request.budget,
      deliveryFee: 1000,
      serviceFee: Math.round(request.budget * 0.05),
      discount: 0,
      total: request.budget + 1000 + Math.round(request.budget * 0.05),
      paymentMethod: 'cash_on_delivery',
      paymentStatus: 'pending',
      deliveryAddress: {
        id: 'addr_default',
        label: 'Maison',
        street: 'Adresse client',
        city: 'Abidjan',
        country: 'Côte d\'Ivoire',
        latitude: 5.36,
        longitude: -4.008,
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mockOrders.push(newOrder);
    return newOrder;
  },
};

export const uploadImage = async (_uri: string): Promise<string> => {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return `https://placeholder.com/image_${Date.now()}.jpg`;
};
