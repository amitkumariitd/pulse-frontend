/**
 * Enums from contracts/schemas/common.yaml
 */

/**
 * Order side (buy or sell)
 */
export const OrderSide = {
  BUY: 'BUY',
  SELL: 'SELL',
} as const;

export type OrderSide = typeof OrderSide[keyof typeof OrderSide];

/**
 * Status values for the order splitting lifecycle (parent order only)
 */
export const OrderQueueStatus = {
  PENDING: 'PENDING',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
  SKIPPED: 'SKIPPED',
} as const;

export type OrderQueueStatus = typeof OrderQueueStatus[keyof typeof OrderQueueStatus];

/**
 * Stages for an individual order slice
 */
export const OrderSliceStage = {
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  PROCESSED: 'PROCESSED',
} as const;

export type OrderSliceStage = typeof OrderSliceStage[keyof typeof OrderSliceStage];

/**
 * Error codes from contracts/schemas/common.md
 */
export const ErrorCode = {
  // Validation Errors (4xx)
  INVALID_REQUEST: 'INVALID_REQUEST',
  INVALID_INSTRUMENT: 'INVALID_INSTRUMENT',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  INVALID_SPLIT_CONFIG: 'INVALID_SPLIT_CONFIG',
  DUPLICATE_ORDER_UNIQUE_KEY: 'DUPLICATE_ORDER_UNIQUE_KEY',
  UNAUTHORIZED: 'UNAUTHORIZED',

  // Business Errors (4xx)
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  MARKET_CLOSED: 'MARKET_CLOSED',

  // System Errors (5xx)
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  BROKER_ERROR: 'BROKER_ERROR',
} as const;

export type ErrorCode = typeof ErrorCode[keyof typeof ErrorCode];

