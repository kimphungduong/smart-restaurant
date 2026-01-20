import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export interface Bill {
  id: string;
  orderId: string;
  tableId: string;
  subtotal: number;
  tax: number;
  discount: number;
  discountPercentage: number;
  total: number;
  paymentMethod?: 'cash' | 'card' | 'transfer' | 'e-wallet';
  status: 'pending' | 'paid' | 'cancelled';
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  order?: any;
}

export interface CreateBillData {
  orderId: string;
  tableId?: string;
  subtotal: number;
  tax?: number;
  discount?: number;
  discountPercentage?: number;
  notes?: string;
}

export interface ApplyDiscountData {
  discountAmount?: number;
  discountPercentage?: number;
  reason?: string;
}

export interface ProcessPaymentData {
  paymentMethod: 'cash' | 'card' | 'transfer' | 'e-wallet';
}

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

export const billApi = {
  createBill: async (data: CreateBillData): Promise<Bill> => {
    const response = await axios.post(`${API_URL}/api/bill`, data, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  getBillById: async (id: string): Promise<Bill> => {
    const response = await axios.get(`${API_URL}/api/bill/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  getBillByOrderId: async (orderId: string): Promise<Bill> => {
    const response = await axios.get(`${API_URL}/api/bill/order/${orderId}`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  getBillsByTable: async (tableId: string): Promise<Bill[]> => {
    const response = await axios.get(`${API_URL}/api/bill/table/${tableId}`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  applyDiscount: async (billId: string, data: ApplyDiscountData): Promise<Bill> => {
    const response = await axios.patch(`${API_URL}/api/bill/${billId}/discount`, data, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  processPayment: async (billId: string, data: ProcessPaymentData): Promise<Bill> => {
    const response = await axios.patch(`${API_URL}/api/bill/${billId}/payment`, data, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  confirmPayment: async (billId: string): Promise<Bill> => {
    const response = await axios.post(`${API_URL}/api/bill/${billId}/confirm-payment`, {}, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  getAllBills: async (): Promise<Bill[]> => {
    const response = await axios.get(`${API_URL}/api/bill`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },

  getPendingBills: async (): Promise<Bill[]> => {
    const response = await axios.get(`${API_URL}/api/bill/status/pending`, {
      headers: getAuthHeaders(),
    });
    return response.data.data || response.data;
  },
};
