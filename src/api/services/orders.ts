/**
 * Orders API service
 * Handles all order-related API calls
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */

import { BaseApiService } from '../base';
import type { CreateOrderRequest, CreateOrderResponse, Order, ListOrdersResponse, PnLEntry } from '../../types/api';
import { mockCreateOrder } from '../mock/orders';
import { mockActiveOrders, mockHistoricalOrders, mockPnLData } from '../mock/orderData';
import { config } from '../../config/env';
import { OrderQueueStatus } from '../../types/enums';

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
  async getOrder(orderId: string): Promise<Order> {
    if (this.useMock) {
      const allOrders = [...mockActiveOrders, ...mockHistoricalOrders];
      const order = allOrders.find(o => o.order_id === orderId);
      if (!order) {
        throw new Error(`Order not found: ${orderId}`);
      }
      return Promise.resolve(order);
    }

    return this.get(`/api/orders/${orderId}`);
  }

  /**
   * List active orders
   * GET /api/orders?status=active
   *
   * @returns Promise with list of active orders
   */
  async listActiveOrders(): Promise<ListOrdersResponse> {
    if (this.useMock) {
      return Promise.resolve({
        orders: mockActiveOrders,
        total: mockActiveOrders.length,
      });
    }

    return this.get('/api/orders', {
      params: {
        status: [OrderQueueStatus.PENDING, OrderQueueStatus.IN_PROGRESS].join(',')
      }
    });
  }

  /**
   * List historical orders
   * GET /api/orders?status=done
   *
   * @returns Promise with list of historical orders
   */
  async listHistoricalOrders(): Promise<ListOrdersResponse> {
    if (this.useMock) {
      return Promise.resolve({
        orders: mockHistoricalOrders,
        total: mockHistoricalOrders.length,
      });
    }

    return this.get('/api/orders', {
      params: {
        status: OrderQueueStatus.DONE
      }
    });
  }

  /**
   * Get P&L data
   * GET /api/pnl
   *
   * @returns Promise with P&L entries
   */
  async getPnL(): Promise<PnLEntry[]> {
    if (this.useMock) {
      return Promise.resolve(mockPnLData);
    }

    return this.get('/api/pnl');
  }

  /**
   * Cancel an order
   * DELETE /api/orders/{order_id}
   *
   * @param orderId - The order ID to cancel
   * @returns Promise with cancellation response
   */
  async cancelOrder(orderId: string): Promise<{ success: boolean; message: string }> {
    if (this.useMock) {
      // Simulate cancellation
      const order = mockActiveOrders.find(o => o.order_id === orderId);
      if (!order) {
        throw new Error(`Order not found: ${orderId}`);
      }
      if (order.status === OrderQueueStatus.DONE) {
        throw new Error('Cannot cancel completed order');
      }

      // In real implementation, this would update the order status
      return Promise.resolve({
        success: true,
        message: `Order ${orderId} cancelled successfully`,
      });
    }

    return this.delete(`/api/orders/${orderId}`);
  }
}

/**
 * Singleton instance of the orders API service
 */
export const ordersApi = new OrdersApiService();

