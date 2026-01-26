/**
 * API types from contracts/service-groups/pulse-backend/services/gapi-api/api.md
 * and contracts/schemas/common.yaml
 */

import { OrderSide } from './enums';

/**
 * Split configuration for order splitting
 * From contracts/schemas/common.yaml
 */
export interface SplitConfig {
  /** Number of child orders to create (2-100) */
  num_splits: number;
  /** Total duration in minutes (1-1440, max 24 hours) */
  duration_minutes: number;
  /** Whether to apply randomization (default: true) */
  randomize?: boolean;
}

/**
 * Request body for POST /api/orders
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */
export interface CreateOrderRequest {
  /** Unique key for order deduplication */
  order_unique_key: string;
  /** Trading symbol in format EXCHANGE:SYMBOL (e.g., NSE:RELIANCE) */
  instrument: string;
  /** Order side (BUY or SELL) */
  side: OrderSide;
  /** Total number of shares to trade (must be > 0 and >= num_splits) */
  total_quantity: number;
  /** Split configuration */
  split_config: SplitConfig;
}

/**
 * Response body for POST /api/orders (202 Accepted)
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */
export interface CreateOrderResponse {
  /** Unique identifier for the order (parent order) */
  order_id: string;
  /** Client-provided unique key (echoed from request) */
  order_unique_key: string;
}

/**
 * Health check response
 * From contracts/service-groups/pulse-backend/services/gapi-api/api.md
 */
export interface HealthResponse {
  status: string;
}

