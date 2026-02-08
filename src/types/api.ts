/**
 * API types from contracts/service-groups/pulse-backend/services/gapi-api/api.md
 * and contracts/schemas/common.yaml
 */

import { OrderSide, OrderQueueStatus, OrderSliceStage } from './enums';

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

/**
 * Order slice (sub-order) details
 * Represents a single slice of a split order
 */
export interface OrderSlice {
  /** Unique identifier for the slice */
  slice_id: string;
  /** Slice number (1-indexed) */
  slice_number: number;
  /** Quantity for this slice */
  quantity: number;
  /** Scheduled execution time */
  scheduled_time: string;
  /** Actual execution time (if executed) */
  execution_time?: string;
  /** Current stage of the slice */
  stage: OrderSliceStage;
  /** Execution price (if executed) */
  price?: number;
  /** Broker order ID (if placed) */
  broker_order_id?: string;
}

/**
 * Full order details with slices
 * Used for displaying order information in the UI
 */
export interface Order {
  /** Unique identifier for the order */
  order_id: string;
  /** Client-provided unique key */
  order_unique_key: string;
  /** Trading symbol */
  instrument: string;
  /** Order side */
  side: OrderSide;
  /** Total quantity */
  total_quantity: number;
  /** Current status */
  status: OrderQueueStatus;
  /** Split configuration */
  split_config: SplitConfig;
  /** Order creation time */
  created_at: string;
  /** Order update time */
  updated_at?: string;
  /** Order slices (sub-orders) */
  slices?: OrderSlice[];
}

/**
 * List orders response
 */
export interface ListOrdersResponse {
  orders: Order[];
  total: number;
}

/**
 * Profit & Loss entry
 */
export interface PnLEntry {
  /** Order ID */
  order_id: string;
  /** Instrument */
  instrument: string;
  /** Order side */
  side: OrderSide;
  /** Total quantity */
  quantity: number;
  /** Average execution price */
  avg_price: number;
  /** Current market price */
  current_price: number;
  /** Realized P&L */
  realized_pnl: number;
  /** Unrealized P&L */
  unrealized_pnl: number;
  /** Total P&L */
  total_pnl: number;
  /** P&L percentage */
  pnl_percentage: number;
}

