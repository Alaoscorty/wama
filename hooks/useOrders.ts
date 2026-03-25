import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersService } from '@/services/orders';
import type { OrderStatus, CartItem, CustomRequest } from '@/types';

export const useOrder = (orderId: string) => {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: () => ordersService.getOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useCustomerOrders = (customerId: string) => {
  return useQuery({
    queryKey: ['customerOrders', customerId],
    queryFn: () => ordersService.getCustomerOrders(customerId),
    enabled: !!customerId,
  });
};

export const useMerchantOrders = (storeId: string) => {
  return useQuery({
    queryKey: ['merchantOrders', storeId],
    queryFn: () => ordersService.getMerchantOrders(storeId),
    enabled: !!storeId,
  });
};

export const useDriverOrders = (driverId: string) => {
  return useQuery({
    queryKey: ['driverOrders', driverId],
    queryFn: () => ordersService.getDriverOrders(driverId),
    enabled: !!driverId,
  });
};

export const useAvailableOrders = () => {
  return useQuery({
    queryKey: ['availableOrders'],
    queryFn: () => ordersService.getAvailableOrdersForDriver(),
    refetchInterval: 10000,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      customerId,
      items,
      deliveryAddress,
      paymentMethod,
      storeId,
      customRequest,
    }: {
      customerId: string;
      items: CartItem[];
      deliveryAddress: any;
      paymentMethod: string;
      storeId?: string;
      customRequest?: CustomRequest;
    }) => ordersService.createOrder(customerId, items, deliveryAddress, paymentMethod, storeId, customRequest),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['customerOrders', variables.customerId] });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ orderId, status, driverId }: { orderId: string; status: OrderStatus; driverId?: string }) =>
      ordersService.updateOrderStatus(orderId, status, driverId),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['order', variables.orderId] });
      void queryClient.invalidateQueries({ queryKey: ['customerOrders'] });
      void queryClient.invalidateQueries({ queryKey: ['merchantOrders'] });
      void queryClient.invalidateQueries({ queryKey: ['driverOrders'] });
      void queryClient.invalidateQueries({ queryKey: ['availableOrders'] });
    },
  });
};

export const useAcceptOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ orderId, driverId }: { orderId: string; driverId: string }) =>
      ordersService.acceptOrder(orderId, driverId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['availableOrders'] });
      void queryClient.invalidateQueries({ queryKey: ['driverOrders'] });
    },
  });
};
