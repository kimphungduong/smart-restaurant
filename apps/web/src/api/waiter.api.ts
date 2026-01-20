import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  location?: string;
  status: 'available' | 'occupied' | 'reserved' | 'inactive';
  qrCode?: string;
  createdAt: string;
  updatedAt: string;
}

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

  getAllTables: async (): Promise<Table[]> => {
    const response = await axios.get(`${API_URL}/api/admin/tables`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },
};
