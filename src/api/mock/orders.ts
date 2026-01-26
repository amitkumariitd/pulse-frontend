/**
 * Mock API for orders
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */

import type { CreateOrderRequest, CreateOrderResponse } from '../../types/api';

/**
 * Mock implementation of POST /api/orders
 * Simulates 500ms network delay
 */
export async function mockCreateOrder(
  request: CreateOrderRequest
): Promise<CreateOrderResponse> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Generate mock order ID
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  return {
    order_id: orderId,
    order_unique_key: request.order_unique_key,
  };
}

/**
 * Mock error responses for testing
 */
export async function mockCreateOrderWithError(
  errorCode: string
): Promise<never> {
  await new Promise((resolve) => setTimeout(resolve, 500));

  const errorMessages: Record<string, string> = {
    INVALID_REQUEST: 'Missing required field',
    INVALID_INSTRUMENT: 'Invalid instrument format',
    INVALID_QUANTITY: 'Quantity must be greater than 0',
    INVALID_SPLIT_CONFIG: 'Invalid split configuration',
    DUPLICATE_ORDER_UNIQUE_KEY: 'Order unique key already exists',
    UNAUTHORIZED: 'Unauthorized',
    INSUFFICIENT_FUNDS: 'Insufficient funds',
    MARKET_CLOSED: 'Market is closed',
    INTERNAL_ERROR: 'Internal server error',
  };

  throw {
    response: {
      status: errorCode === 'INTERNAL_ERROR' ? 500 : 400,
      data: {
        error: {
          code: errorCode,
          message: errorMessages[errorCode] || 'Unknown error',
          details: {},
        },
      },
      headers: {
        'x-trace-id': `t${Math.floor(Date.now() / 1000)}${Math.random().toString(16).substr(2, 12)}`,
        'x-request-id': `r${Math.floor(Date.now() / 1000)}${Math.random().toString(16).substr(2, 12)}`,
      },
    },
  };
}

