import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Order } from '@/api/entities';
import { waiterApi } from '@/api/orders.api';
import { useSocket } from './use-socket';

export function useWaiterOrders() {
  const queryClient = useQueryClient();
  const { on, joinRoom } = useSocket();

  // Join waiters room on mount
  useEffect(() => {
    joinRoom('waiters');
  }, [joinRoom]);

  // Get pending orders
  const {
    data: pendingOrders = [],
    isLoading: isPendingLoading,
    refetch: refetchPending,
  } = useQuery({
    queryKey: ['waiter', 'pending-orders'],
    queryFn: waiterApi.getPendingOrders,
    refetchInterval: 30000, // Refetch every 30 seconds as backup
  });

  // Get active orders
  const {
    data: activeOrders = [],
    isLoading: isActiveLoading,
    refetch: refetchActive,
  } = useQuery({
    queryKey: ['waiter', 'active-orders'],
    queryFn: waiterApi.getActiveOrders,
  });

  // Get ready orders
  const {
    data: readyOrders = [],
    isLoading: isReadyLoading,
    refetch: refetchReady,
  } = useQuery({
    queryKey: ['waiter', 'ready-orders'],
    queryFn: waiterApi.getReadyOrders,
  });

  // Accept order mutation
  const acceptOrder = useMutation({
    mutationFn: waiterApi.acceptOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    },
  });

  // Reject order mutation
  const rejectOrder = useMutation({
    mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
      waiterApi.rejectOrder(orderId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    },
  });

  // Mark as served mutation
  const markAsServed = useMutation({
    mutationFn: waiterApi.markAsServed,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    },
  });

  // Listen to WebSocket events
  useEffect(() => {
    const unsubscribeNew = on('order:new', (order: Order) => {
      console.log('New order received:', order);
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    });

    const unsubscribeReady = on('order:ready', (order: Order) => {
      console.log('Order ready:', order);
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    });

    const unsubscribeUpdate = on('order:update', () => {
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    });

    return () => {
      unsubscribeNew();
      unsubscribeReady();
      unsubscribeUpdate();
    };
  }, [on, queryClient]);

  return {
    pendingOrders,
    activeOrders,
    readyOrders,
    isPendingLoading,
    isActiveLoading,
    isReadyLoading,
    acceptOrder,
    rejectOrder,
    markAsServed,
    refetchPending,
    refetchActive,
    refetchReady,
  };
}
