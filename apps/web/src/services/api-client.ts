import axios, { AxiosInstance } from 'axios';

// const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3008';
const API_BASE_URL = 'http://localhost:3000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add auth token interceptor
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Table APIs
  async getTables(filters?: {
    status?: string;
    location?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const { data } = await this.client.get('/api/admin/tables', { params: filters });
    return data.data || data;
  }

  async getTable(id: string) {
    const { data } = await this.client.get(`/api/admin/tables/${id}`);
    return data.data || data;
  }

  async createTable(tableData: {
    tableNumber: string;
    capacity: number;
    location?: string;
    description?: string;
    status?: string;
  }) {
    const { data } = await this.client.post('/api/admin/tables', tableData);
    return data.data || data;
  }

  async updateTable(id: string, tableData: Partial<{
    tableNumber: string;
    capacity: number;
    location?: string;
    description?: string;
    status?: string;
  }>) {
    const { data } = await this.client.put(`/api/admin/tables/${id}`, tableData);
    return data.data || data;
  }

  async updateTableStatus(id: string, status: string) {
    const { data } = await this.client.patch(`/api/admin/tables/${id}/status`, { status });
    return data.data || data;
  }

  async generateQrCode(id: string) {
    const { data } = await this.client.post(`/api/admin/tables/${id}/qr/generate`);
    return data.data || data;
  }

  async downloadQrCode(id: string, format: 'png' | 'pdf' = 'png') {
    const response = await this.client.get(`/api/admin/tables/${id}/qr/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  async downloadAllQrCodes(format: 'zip' | 'pdf' = 'zip') {
    const response = await this.client.get('/api/admin/tables/qr/download-all', {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  async regenerateAllQrCodes() {
    const { data } = await this.client.post('/api/admin/tables/qr/regenerate-all');
    return data.data || data;
  }
}

export const apiClient = new ApiClient();
