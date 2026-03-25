import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { driversService } from '@/services/drivers';
import type { Driver, Location } from '@/types';

export const useDriverProfile = (userId: string) => {
  return useQuery({
    queryKey: ['driverProfile', userId],
    queryFn: () => driversService.getDriverProfile(userId),
    enabled: !!userId,
  });
};

export const useCreateDriverProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<Driver> }) =>
      driversService.createDriverProfile(userId, data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['driverProfile', variables.userId] });
    },
  });
};

export const useUpdateDriverAvailability = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ userId, isAvailable }: { userId: string; isAvailable: boolean }) =>
      driversService.updateDriverAvailability(userId, isAvailable),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['driverProfile', variables.userId] });
    },
  });
};

export const useUpdateDriverLocation = () => {
  return useMutation({
    mutationFn: ({ userId, location }: { userId: string; location: Location }) =>
      driversService.updateDriverLocation(userId, location),
  });
};
