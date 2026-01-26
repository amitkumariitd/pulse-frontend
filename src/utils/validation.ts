/**
 * Form validation utilities
 * From contracts/service-groups/pulse-frontend/services/pulse-web/contract.md
 */

import type { CreateOrderRequest } from '../types/api';

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Validate instrument format: EXCHANGE:SYMBOL
 * Supported exchanges: NSE, BSE
 */
export function validateInstrument(instrument: string): string | null {
  if (!instrument || instrument.trim() === '') {
    return 'Instrument is required';
  }

  const pattern = /^(NSE|BSE):[A-Z0-9]+$/;
  if (!pattern.test(instrument)) {
    return 'Invalid format. Use EXCHANGE:SYMBOL (e.g., NSE:RELIANCE)';
  }

  return null;
}

/**
 * Validate total quantity
 * Must be > 0 and >= num_splits
 */
export function validateQuantity(quantity: number, numSplits: number): string | null {
  if (!quantity || quantity <= 0) {
    return 'Quantity must be greater than 0';
  }

  if (quantity < numSplits) {
    return `Quantity must be at least ${numSplits} (equal to number of splits)`;
  }

  return null;
}

/**
 * Validate number of splits
 * Must be between 2 and 100
 */
export function validateNumSplits(numSplits: number): string | null {
  if (!numSplits) {
    return 'Number of splits is required';
  }

  if (numSplits < 2) {
    return 'Number of splits must be at least 2';
  }

  if (numSplits > 100) {
    return 'Number of splits cannot exceed 100';
  }

  return null;
}

/**
 * Validate duration in minutes
 * Must be between 1 and 1440 (24 hours)
 */
export function validateDuration(duration: number): string | null {
  if (!duration) {
    return 'Duration is required';
  }

  if (duration < 1) {
    return 'Duration must be at least 1 minute';
  }

  if (duration > 1440) {
    return 'Duration cannot exceed 1440 minutes (24 hours)';
  }

  return null;
}

/**
 * Validate order unique key
 * Must be non-empty string
 */
export function validateOrderUniqueKey(key: string): string | null {
  if (!key || key.trim() === '') {
    return 'Order unique key is required';
  }

  return null;
}

/**
 * Validate entire order request
 */
export function validateOrderRequest(request: Partial<CreateOrderRequest>): ValidationResult {
  const errors: ValidationError[] = [];

  // Validate order_unique_key
  const keyError = validateOrderUniqueKey(request.order_unique_key || '');
  if (keyError) {
    errors.push({ field: 'order_unique_key', message: keyError });
  }

  // Validate instrument
  const instrumentError = validateInstrument(request.instrument || '');
  if (instrumentError) {
    errors.push({ field: 'instrument', message: instrumentError });
  }

  // Validate side
  if (!request.side) {
    errors.push({ field: 'side', message: 'Order side is required' });
  }

  // Validate num_splits
  const numSplits = request.split_config?.num_splits || 0;
  const numSplitsError = validateNumSplits(numSplits);
  if (numSplitsError) {
    errors.push({ field: 'num_splits', message: numSplitsError });
  }

  // Validate duration
  const duration = request.split_config?.duration_minutes || 0;
  const durationError = validateDuration(duration);
  if (durationError) {
    errors.push({ field: 'duration_minutes', message: durationError });
  }

  // Validate quantity (depends on num_splits)
  const quantity = request.total_quantity || 0;
  const quantityError = validateQuantity(quantity, numSplits);
  if (quantityError) {
    errors.push({ field: 'total_quantity', message: quantityError });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

