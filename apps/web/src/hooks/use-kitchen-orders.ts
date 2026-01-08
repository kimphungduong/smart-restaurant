import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Order } from '@/api/entities';
import { kitchenApi } from '@/api/orders.api';
import { useSocket } from './use-socket';

export function useKitchenOrders() {
  const queryClient = useQueryClient();
  const { on, joinRoom } = useSocket();

  // Join kitchen room on mount
  useEffect(() => {
    joinRoom('kitchen');
  }, [joinRoom]);

  // Get kitchen queue (accepted orders)
  const {
    data: queueOrders = [],
    isLoading: isQueueLoading,
    refetch: refetchQueue,
  } = useQuery({
    queryKey: ['kitchen', 'queue'],
    queryFn: kitchenApi.getKitchenQueue,
  });

  // Get preparing orders
  const {
    data: preparingOrders = [],
    isLoading: isPreparingLoading,
    refetch: refetchPreparing,
  } = useQuery({
    queryKey: ['kitchen', 'preparing'],
    queryFn: kitchenApi.getPreparingOrders,
  });

  // Get ready orders
  const {
    data: readyOrders = [],
    isLoading: isReadyLoading,
    refetch: refetchReady,
  } = useQuery({
    queryKey: ['kitchen', 'ready'],
    queryFn: kitchenApi.getReadyOrders,
  });

  // Get all active orders
  const {
    data: activeOrders = [],
    isLoading: isActiveLoading,
    refetch: refetchActive,
  } = useQuery({
    queryKey: ['kitchen', 'active-orders'],
    queryFn: kitchenApi.getActiveOrders,
  });

  // Start preparing mutation
  const startPreparing = useMutation({
    mutationFn: kitchenApi.startPreparing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen'] });
    },
  });

  // Mark as ready mutation
  const markAsReady = useMutation({
    mutationFn: kitchenApi.markAsReady,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen'] });
    },
  });

  // Listen to WebSocket events
  useEffect(() => {
    const unsubscribeAccepted = on('order:accepted', (order: Order) => {
      console.log('Order accepted and sent to kitchen:', order);
      queryClient.invalidateQueries({ queryKey: ['kitchen'] });
    });

    const unsubscribePreparing = on('order:preparing', () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen'] });
    });

    const unsubscribeReady = on('order:ready', () => {
      queryClient.invalidateQueries({ queryKey: ['kitchen'] });
    });

    return () => {
      unsubscribeAccepted();
      unsubscribePreparing();
      unsubscribeReady();
    };
  }, [on, queryClient]);

  return {
    queueOrders,
    preparingOrders,
    readyOrders,
    activeOrders,
    isQueueLoading,
    isPreparingLoading,
    isReadyLoading,
    isActiveLoading,
    startPreparing,
    markAsReady,
    refetchQueue,
    refetchPreparing,
    refetchReady,
    refetchActive,
  };
}
