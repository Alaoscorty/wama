import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storesService } from '@/services/stores';
import type { Store, Product, StoreCategory } from '@/types';

export const useStores = (category?: StoreCategory) => {
  return useQuery({
    queryKey: ['stores', category],
    queryFn: () => storesService.getAllStores(category),
  });
};

export const useStore = (storeId: string) => {
  return useQuery({
    queryKey: ['store', storeId],
    queryFn: () => storesService.getStoreById(storeId),
    enabled: !!storeId,
  });
};

export const useMerchantStore = (ownerId: string) => {
  return useQuery({
    queryKey: ['merchantStore', ownerId],
    queryFn: () => storesService.getStoreByOwner(ownerId),
    enabled: !!ownerId,
  });
};

export const useStoreProducts = (storeId: string) => {
  return useQuery({
    queryKey: ['products', storeId],
    queryFn: () => storesService.getProductsByStore(storeId),
    enabled: !!storeId,
  });
};

export const useProduct = (productId: string) => {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: () => storesService.getProductById(productId),
    enabled: !!productId,
  });
};

export const useCreateStore = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (store: Omit<Store, 'id'>) => storesService.createStore(store),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });
};

export const useUpdateStore = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ storeId, updates }: { storeId: string; updates: Partial<Store> }) =>
      storesService.updateStore(storeId, updates),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['store', variables.storeId] });
      void queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (product: Omit<Product, 'id'>) => storesService.createProduct(product),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['products', variables.storeId] });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ productId, updates }: { productId: string; updates: Partial<Product> }) =>
      storesService.updateProduct(productId, updates),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (productId: string) => storesService.deleteProduct(productId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};
