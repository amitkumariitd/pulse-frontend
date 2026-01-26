/**
 * Mock API for orders
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */

import type { CreateOrderRequest, CreateOrderResponse } from '../../types/api';
import { generateSource } from '../../utils/tracing';

/**
 * Mock implementation of POST /api/orders
 * Simulates 500ms network delay and returns tracing headers
 */
export async function mockCreateOrder(
  request: CreateOrderRequest
): Promise<CreateOrderResponse & { _tracing?: any }> {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));

  // Generate mock order ID
  const orderId = `ord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Simulate backend tracing headers
  // In a real scenario, these would come from the backend response
  const mockTracingHeaders = {
    trace_source: generateSource('GAPI', 'POST', '/api/orders'),
    request_source: generateSource('GAPI', 'POST', '/api/orders'),
    span_source: `PULSE-WEB:POST/api/orders->${generateSource('GAPI', 'POST', '/api/orders')}`,
  };

  return {
    order_id: orderId,
    order_unique_key: request.order_unique_key,
    _tracing: mockTracingHeaders,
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

  // Generate proper tracing IDs
  const timestamp = Math.floor(Date.now() / 1000);
  const traceId = `t${timestamp}${Math.random().toString(16).substr(2, 12)}`;
  const requestId = `r${timestamp}${Math.random().toString(16).substr(2, 12)}`;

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
        'x-trace-id': traceId,
        'x-trace-source': generateSource('GAPI', 'POST', '/api/orders'),
        'x-request-id': requestId,
        'x-request-source': generateSource('GAPI', 'POST', '/api/orders'),
        'x-span-source': `PULSE-WEB:POST/api/orders->${generateSource('GAPI', 'POST', '/api/orders')}`,
      },
    },
  };
}

