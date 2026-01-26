/**
 * Error types and utilities
 *
 * @see contracts/schemas/common.md - API error format
 * @see contracts/standards/tracing/README.md - Tracing standard
 */

import { ErrorCode } from './enums';

/**
 * API error response format
 *
 * @see contracts/schemas/common.md
 */
export interface ApiError {
  error: {
    /** Error code */
    code: ErrorCode | string;
    /** Human-readable error message */
    message: string;
    /** Additional error details */
    details: Record<string, any>;
  };
}

/**
 * Re-export tracing types from contracts
 *
 * @see src/types/contracts/tracing.ts
 * @see contracts/standards/tracing/README.md
 */
export type { TracingHeaders, TracingContext } from './contracts';

/**
 * User-friendly error messages for each error code
 * From contracts/service-groups/pulse-frontend/services/pulse-web/contract.md
 */
export const ERROR_MESSAGES: Record<ErrorCode, string> = {
  // Validation Errors (4xx)
  [ErrorCode.INVALID_REQUEST]: 'Please check your input and try again',
  [ErrorCode.INVALID_INSTRUMENT]: 'Invalid instrument format. Use EXCHANGE:SYMBOL (e.g., NSE:RELIANCE)',
  [ErrorCode.INVALID_QUANTITY]: 'Quantity must be greater than 0 and at least equal to number of splits',
  [ErrorCode.INVALID_SPLIT_CONFIG]: 'Invalid split configuration. Check num_splits (2-100) and duration (1-1440 minutes)',
  [ErrorCode.DUPLICATE_ORDER_UNIQUE_KEY]: 'This order has already been submitted with different parameters',
  [ErrorCode.UNAUTHORIZED]: 'Please log in to continue',
  
  // Business Errors (4xx)
  [ErrorCode.INSUFFICIENT_FUNDS]: 'Insufficient funds to place this order',
  [ErrorCode.MARKET_CLOSED]: 'Market is currently closed. Please try again during market hours',
  
  // System Errors (5xx)
  [ErrorCode.INTERNAL_ERROR]: 'An unexpected error occurred. Please try again',
  [ErrorCode.DATABASE_ERROR]: 'Database error. Please try again later',
  [ErrorCode.BROKER_ERROR]: 'Broker API error. Please contact support',
};

/**
 * Get user-friendly error message for an error code
 */
export function getErrorMessage(code: string): string {
  return ERROR_MESSAGES[code as ErrorCode] || 'An unexpected error occurred';
}

