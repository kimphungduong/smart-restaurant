import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Order } from '@/api/entities';
import { waiterApi } from '@/api/orders.api';
import { useSocket } from './use-socket';

export function useWaiterOrders() {
  const queryClient = useQueryClient();
  const { on, joinRoom, isConnected } = useSocket();

  // Join waiters room on mount and when reconnected
  useEffect(() => {
    if (isConnected) {
      console.log('[WaiterOrders] Socket connected, joining waiters room');
      joinRoom('waiters');
    }
  }, [joinRoom, isConnected]);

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
      console.log('[WaiterOrders] New order received:', order);
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
      // Force refetch immediately
      queryClient.refetchQueries({ queryKey: ['waiter', 'pending-orders'] });
      queryClient.refetchQueries({ queryKey: ['waiter', 'active-orders'] });
    });

    const unsubscribeReady = on('order:ready', (order: Order) => {
      console.log('[WaiterOrders] Order ready:', order);
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
      queryClient.refetchQueries({ queryKey: ['waiter', 'ready-orders'] });
    });

    const unsubscribeUpdate = on('order:update', () => {
      console.log('[WaiterOrders] Order update');
      queryClient.invalidateQueries({ queryKey: ['waiter'] });
    });

    return () => {
      unsubscribeNew();
      unsubscribeReady();
      unsubscribeUpdate();
    };
  }, [on, queryClient]);

  return {
    orders: activeOrders, // All active orders combined
    pendingOrders,
    activeOrders,
    readyOrders,
    isPending: isPendingLoading || isActiveLoading || isReadyLoading,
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
