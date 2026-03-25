import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatService } from '@/services/chat';
export const useMessages = (orderId: string) => {
  return useQuery({
    queryKey: ['messages', orderId],
    queryFn: () => chatService.getMessagesForOrder(orderId),
    enabled: !!orderId,
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({
      orderId,
      senderId,
      senderType,
      content,
      type,
    }: {
      orderId: string;
      senderId: string;
      senderType: 'customer' | 'driver' | 'merchant' | 'system';
      content: string;
      type?: 'text' | 'image' | 'location';
    }) => chatService.sendMessage(orderId, senderId, senderType, content, type),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ['messages', variables.orderId] });
    },
  });
};

export const useMarkMessagesAsRead = () => {
  return useMutation({
    mutationFn: ({ orderId, userId }: { orderId: string; userId: string }) =>
      chatService.markMessagesAsRead(orderId, userId),
  });
};
