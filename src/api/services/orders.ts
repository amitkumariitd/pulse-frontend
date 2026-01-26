/**
 * Orders API service
 * Handles all order-related API calls
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */

import { BaseApiService } from '../base';
import type { CreateOrderRequest, CreateOrderResponse } from '../../types/api';
import { mockCreateOrder } from '../mock/orders';
import { config } from '../../config/env';

/**
 * Orders API service
 * Provides methods for order management
 */
export class OrdersApiService extends BaseApiService {
  private readonly useMock: boolean;

  constructor(useMock: boolean = config.enableMockApi) {
    super();
    this.useMock = useMock;
  }

  /**
   * Create a new split order
   * POST /api/orders
   * 
   * @param request - Order creation request
   * @returns Promise with order creation response
   */
  async createOrder(request: CreateOrderRequest): Promise<CreateOrderResponse> {
    // Use mock API if configured
    if (this.useMock) {
      return mockCreateOrder(request);
    }

    // Use real API
    return this.post<CreateOrderRequest, CreateOrderResponse>('/api/orders', request);
  }

  /**
   * Get order by ID
   * GET /api/orders/{order_id}
   * 
   * @param orderId - The order ID
   * @returns Promise with order details
   */
  async getOrder(orderId: string): Promise<any> {
    if (this.useMock) {
      throw new Error('Mock API: getOrder not implemented');
    }

    return this.get(`/api/orders/${orderId}`);
  }

  /**
   * List orders
   * GET /api/orders
   * 
   * @param params - Query parameters for filtering
   * @returns Promise with list of orders
   */
  async listOrders(params?: Record<string, any>): Promise<any> {
    if (this.useMock) {
      throw new Error('Mock API: listOrders not implemented');
    }

    return this.get('/api/orders', { params });
  }

  /**
   * Cancel an order
   * DELETE /api/orders/{order_id}
   * 
   * @param orderId - The order ID to cancel
   * @returns Promise with cancellation response
   */
  async cancelOrder(orderId: string): Promise<any> {
    if (this.useMock) {
      throw new Error('Mock API: cancelOrder not implemented');
    }

    return this.delete(`/api/orders/${orderId}`);
  }
}

/**
 * Singleton instance of the orders API service
 */
export const ordersApi = new OrdersApiService();

