import { useQuery } from '@tanstack/react-query';
import { managementApi } from '@/api/orders.api';

export const useOrders = () => {
  return useQuery({
    queryKey: ['orders', 'management'],
    queryFn: managementApi.getOrders,
  });
};
