import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface TableWithOrders {
  tableId: string;
  tableNumber: string;
  activeOrders: any[];
  orderCount: number;
  totalAmount: number;
}

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

export const waiterApi = {
  getAssignedTables: async (): Promise<TableWithOrders[]> => {
    const response = await axios.get(`${API_URL}/api/waiter/assigned-tables`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },
};
