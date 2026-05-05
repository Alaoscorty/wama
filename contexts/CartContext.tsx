import createContextHook from '@nkzw/create-context-hook';
import { useState, useCallback, useMemo, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem, Product, SelectedOption } from '@/types';

interface CartState {
  items: CartItem[];
  isLoading: boolean;
}

export const [CartContext, useCart] = createContextHook(() => {
  const [state, setState] = useState<CartState>({
    items: [],
    isLoading: true,
  });

  useEffect(() => {
    const loadCartAsync = async () => {
      try {
        const savedCart = await AsyncStorage.getItem('cart');
        if (savedCart) {
          const items = JSON.parse(savedCart) as CartItem[];
          setState({ items, isLoading: false });
        } else {
          setState({ items: [], isLoading: false });
        }
      } catch {
        setState({ items: [], isLoading: false });
      }
    };
    void loadCartAsync();
  }, []);

  const loadCart = useCallback(async () => {
    try {
      const savedCart = await AsyncStorage.getItem('cart');
      if (savedCart) {
        const items = JSON.parse(savedCart) as CartItem[];
        setState({ items, isLoading: false });
      } else {
        setState({ items: [], isLoading: false });
      }
    } catch {
      setState({ items: [], isLoading: false });
    }
  }, []);

  const saveCart = useCallback(async (items: CartItem[]) => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save cart:', error);
    }
  }, []);

  const addItem = useCallback((
    product: Product,
    quantity: number,
    selectedOptions: SelectedOption[] = [],
    notes?: string
  ) => {
    setState((prev) => {
      const existingItemIndex = prev.items.findIndex(
        (item) =>
          item.product.id === product.id &&
          JSON.stringify(item.selectedOptions) === JSON.stringify(selectedOptions)
      );

      let newItems: CartItem[];
      if (existingItemIndex >= 0) {
        newItems = [...prev.items];
        newItems[existingItemIndex] = {
          ...newItems[existingItemIndex],
          quantity: newItems[existingItemIndex].quantity + quantity,
        };
      } else {
        newItems = [
          ...prev.items,
          {
            id: `cart_${Date.now()}`,
            product,
            quantity,
            selectedOptions,
            notes,
          },
        ];
      }

      void saveCart(newItems);
      return { ...prev, items: newItems };
    });
  }, [saveCart]);

  const removeItem = useCallback((itemId: string) => {
    setState((prev) => {
      const newItems = prev.items.filter((item) => item.id !== itemId);
      void saveCart(newItems);
      return { ...prev, items: newItems };
    });
  }, [saveCart]);

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    setState((prev) => {
      // Validate quantity
      if (quantity <= 0) {
        const newItems = prev.items.filter((item) => item.id !== itemId);
        void saveCart(newItems);
        return { ...prev, items: newItems };
      }
      
      // Max quantity limit (prevent abuse)
      if (quantity > 100) {
        quantity = 100;
      }

      const newItems = prev.items.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      );
      void saveCart(newItems);
      return { ...prev, items: newItems };
    });
  }, [saveCart]);

  const clearCart = useCallback(() => {
    setState((prev) => {
      void saveCart([]);
      return { ...prev, items: [] };
    });
  }, [saveCart]);

  const totals = useMemo(() => {
    const subtotal = state.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const deliveryFee = state.items.length > 0 ? 1000 : 0;
    const serviceFee = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + serviceFee;

    return {
      subtotal,
      deliveryFee,
      serviceFee,
      total,
      itemCount: state.items.reduce((sum, item) => sum + item.quantity, 0),
    };
  }, [state.items]);

  return useMemo(() => ({
    ...state,
    ...totals,
    loadCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  }), [state, totals, loadCart, addItem, removeItem, updateQuantity, clearCart]);
});
