import axios, { AxiosInstance } from 'axios';
import { app } from '@/config';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: app.apiBaseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        Expires: '0',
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

  // --- MENU CATEGORIES ---
  async getCategories(sortBy?: string, sortOrder?: 'ASC' | 'DESC') {
    const { data } = await this.client.get('/admin/menu/categories', {
      params: { sortBy, sortOrder },
    });
    return data.data || data;
  }

  async getCategory(id: string) {
    const { data } = await this.client.get(`/admin/menu/categories/${id}`);
    return data.data || data;
  }

  async createCategory(categoryData: {
    name: string;
    description?: string;
    displayOrder?: number;
    status?: string;
  }) {
    const { data } = await this.client.post('/admin/menu/categories', categoryData);
    return data.data || data;
  }

  async updateCategory(
    id: string,
    categoryData: Partial<{
      name: string;
      description?: string;
      displayOrder?: number;
      status?: string;
    }>
  ) {
    const { data } = await this.client.put(`/admin/menu/categories/${id}`, categoryData);
    return data.data || data;
  }

  async updateCategoryStatus(id: string, status: string) {
    const { data } = await this.client.patch(`/admin/menu/categories/${id}/status`, { status });
    return data.data || data;
  }

  async deleteCategory(id: string) {
    const { data } = await this.client.delete(`/admin/menu/categories/${id}`);
    return data;
  }

  // --- MENU ITEMS ---
  async getMenuItems(filters?: {
    search?: string;
    categoryId?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
    page?: number;
    limit?: number;
  }) {
    const { data } = await this.client.get('/admin/menu/items', { params: filters });
    return data; // Return full response for pagination
  }

  async getMenuItem(id: string) {
    const { data } = await this.client.get(`/admin/menu/items/${id}`);
    return data.data || data;
  }

  async createMenuItem(itemData: any) {
    const { data } = await this.client.post('/admin/menu/items', itemData);
    return data.data || data;
  }

  async updateMenuItem(id: string, itemData: any) {
    const { data } = await this.client.put(`/admin/menu/items/${id}`, itemData);
    return data.data || data;
  }

  async updateMenuItemStatus(id: string, status: string) {
    const { data } = await this.client.patch(`/admin/menu/items/${id}/status`, { status });
    return data.data || data;
  }

  async deleteMenuItem(id: string) {
    const { data } = await this.client.delete(`/admin/menu/items/${id}`);
    return data;
  }

  // --- TABLES ---
  async getTables(filters?: {
    status?: string;
    location?: string;
    sortBy?: string;
    sortOrder?: string;
  }) {
    const { data } = await this.client.get('/admin/tables', { params: filters });
    return data.data || data;
  }

  async getTable(id: string) {
    const { data } = await this.client.get(`/admin/tables/${id}`);
    return data.data || data;
  }

  async createTable(tableData: {
    tableNumber: string;
    capacity: number;
    location?: string;
    description?: string;
    status?: string;
  }) {
    const { data } = await this.client.post('/admin/tables', tableData);
    return data.data || data;
  }

  async updateTable(
    id: string,
    tableData: Partial<{
      tableNumber: string;
      capacity: number;
      location?: string;
      description?: string;
      status?: string;
    }>
  ) {
    const { data } = await this.client.put(`/admin/tables/${id}`, tableData);
    return data.data || data;
  }

  async updateTableStatus(id: string, status: string) {
    const { data } = await this.client.patch(`/admin/tables/${id}/status`, { status });
    return data.data || data;
  }

  async generateQrCode(id: string) {
    const { data } = await this.client.post(`/admin/tables/${id}/qr/generate`);
    return data.data || data;
  }

  async downloadQrCode(id: string, format: 'png' | 'pdf' = 'png') {
    const response = await this.client.get(`/admin/tables/${id}/qr/download`, {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  async downloadAllQrCodes(format: 'zip' | 'pdf' = 'zip') {
    const response = await this.client.get('/admin/tables/qr/download-all', {
      params: { format },
      responseType: 'blob',
    });
    return response.data;
  }

  async regenerateAllQrCodes() {
    const { data } = await this.client.post('/admin/tables/qr/regenerate-all');
    return data.data || data;
  }

  // --- MENU ITEM PHOTOS ---
  async getItemPhotos(itemId: string) {
    const { data } = await this.client.get(`/admin/menu/items/${itemId}/photos`);
    return data.data || data;
  }

  async addItemPhoto(itemId: string, photoData: { url: string; isPrimary?: boolean }) {
    const { data } = await this.client.post(`/admin/menu/items/${itemId}/photos`, photoData);
    return data.data || data;
  }

  async removeItemPhoto(itemId: string, photoId: string) {
    const { data } = await this.client.delete(`/admin/menu/items/${itemId}/photos/${photoId}`);
    return data;
  }

  async setItemPhotoPrimary(itemId: string, photoId: string) {
    const { data } = await this.client.patch(
      `/admin/menu/items/${itemId}/photos/${photoId}/primary`
    );
    return data.data || data;
  }

  // --- MODIFIER GROUPS ---
  async getModifierGroups() {
    const { data } = await this.client.get('/admin/menu/modifier-groups');
    return data.data || data;
  }

  async getModifierGroup(id: string) {
    const { data } = await this.client.get(`/admin/menu/modifier-groups/${id}`);
    return data.data || data;
  }

  async createModifierGroup(groupData: {
    name: string;
    selectionType?: string;
    isRequired?: boolean;
    minSelections?: number;
    maxSelections?: number;
  }) {
    const { data } = await this.client.post('/admin/menu/modifier-groups', groupData);
    return data.data || data;
  }

  async updateModifierGroup(
    id: string,
    groupData: Partial<{
      name: string;
      selectionType?: string;
      isRequired?: boolean;
      minSelections?: number;
      maxSelections?: number;
      status?: string;
    }>
  ) {
    const { data } = await this.client.put(`/admin/menu/modifier-groups/${id}`, groupData);
    return data.data || data;
  }

  async deleteModifierGroup(id: string) {
    const { data } = await this.client.delete(`/admin/menu/modifier-groups/${id}`);
    return data;
  }

  // --- MODIFIER OPTIONS ---
  async getModifierOptions(groupId: string) {
    const { data } = await this.client.get(`/admin/menu/modifier-groups/${groupId}/options`);
    return data.data || data;
  }

  async createModifierOption(
    groupId: string,
    optionData: { name: string; priceAdjustment?: number }
  ) {
    const { data } = await this.client.post(
      `/admin/menu/modifier-groups/${groupId}/options`,
      optionData
    );
    return data.data || data;
  }

  async updateModifierOption(
    optionId: string,
    optionData: Partial<{ name: string; priceAdjustment?: number; status?: string }>
  ) {
    const { data } = await this.client.put(`/admin/menu/modifier-options/${optionId}`, optionData);
    return data.data || data;
  }

  async deleteModifierOption(optionId: string) {
    const { data } = await this.client.delete(`/admin/menu/modifier-options/${optionId}`);
    return data;
  }

  // --- ITEM MODIFIER GROUPS ---
  async getItemModifierGroups(itemId: string) {
    const { data } = await this.client.get(`/admin/menu/items/${itemId}/modifier-groups`);
    return data.data || data;
  }

  async attachModifierGroups(itemId: string, groupIds: string[]) {
    const { data } = await this.client.post(`/admin/menu/items/${itemId}/modifier-groups`, {
      groupIds,
    });
    return data.data || data;
  }

  async detachModifierGroup(itemId: string, groupId: string) {
    const { data } = await this.client.delete(
      `/admin/menu/items/${itemId}/modifier-groups/${groupId}`
    );
    return data.data || data;
  }

  async getGuestMenu(params?: {
    q?: string;
    categoryId?: string;
    sort?: string;
    chefRecommended?: boolean;
    page?: number;
    limit?: number;
  }) {
    const { data } = await this.client.get('/menu', { params });
    return data.data || data;
  }

  async getGuestMenuItem(id: string) {
    const { data } = await this.client.get(`/menu/${id}`);
    return data.data || data;
  }

  // Get featured items for carousel (admin-configured)
  async getFeaturedItems(limit: number = 5) {
    const { data } = await this.client.get('/menu/featured', { params: { limit } });
    return data.data || data;
  }

  // --- ORDER MANAGEMENT ---
  async createOrder(orderData: {
    tableId?: string;
    userId?: string;
    items: Array<{
      itemId: string;
      quantity: number;
      price: number;
      modifiers?: Array<{
        groupId: string;
        groupName: string;
        optionId: string;
        optionName: string;
        priceAdjustment: number;
      }>;
      specialInstructions?: string;
    }>;
    notes?: string;
  }) {
    console.log('🔍 [API Client] Creating order with data:', orderData);
    const { data } = await this.client.post('/order', orderData);
    console.log('📦 [API Client] Create order raw response:', data);
    // Backend may wrap response in data.data or return directly
    const result = data.data || data;
    console.log('✅ [API Client] Create order normalized response:', result);
    return result;
  }

  /**
   * Get active order for a table (order that hasn't been completed/cancelled)
   */
  async getActiveOrder(tableId: string): Promise<{
    id: string;
    tableId: string;
    status: string;
    totalAmount: number;
    items: Array<{
      id: string;
      menuItemId: string;
      quantity: number;
      price: number;
      modifiers: any[];
      notes?: string;
      menuItem: {
        id: string;
        name: string;
        price: number;
        imageUrl?: string;
      };
    }>;
    createdAt: string;
    updatedAt: string;
  } | null> {
    const { data } = await this.client.get('/order/active', {
      params: { tableId },
    });
    return data.data || null;
  }

  /**
   * Get order history for a table
   */
  async getOrdersByTable(tableId: string) {
    const { data } = await this.client.get(`/order/table/${tableId}`);
    return data.data || [];
  }

  /**
   * Complete an order (payment done)
   */
  async completeOrder(orderId: string) {
    const { data } = await this.client.post(`/order/${orderId}/complete`);
    return data.data || data;
  }

  async getOrder(id: string) {
    console.log('🔍 [API Client] Getting order:', id);
    const { data } = await this.client.get(`/order/${id}`);
    console.log('📦 [API Client] Raw response:', data);
    // Backend may wrap response in data.data
    const result = data.data || data;
    console.log('✅ [API Client] Normalized response:', result);
    return result;
  }

  // --- QR TOKEN VERIFICATION ---
  async verifyQrToken(token: string): Promise<{
    tableId: string;
    tableNumber: string;
    tableCapacity: number;
    tableLocation?: string;
  }> {
    const { data } = await this.client.get('/menu/qr-verify', {
      params: { token },
    });

    console.log('🔍 API verifyQrToken raw response:', data);

    // API có thể trả về data.data hoặc data trực tiếp
    const responseData = data.data || data;

    console.log('📦 Parsed response data:', responseData);

    return {
      tableId: responseData.tableId,
      tableNumber: responseData.tableNumber,
      tableCapacity: responseData.tableCapacity,
      tableLocation: responseData.tableLocation,
    };
  }

  // --- PAYMENT VERIFICATION ---
  async verifyTransaction(transactionId: string) {
    const { data } = await this.client.get(`/payments/${transactionId}/verify`);
    return data.data || data;
  }
}


export const apiClient = new ApiClient();
