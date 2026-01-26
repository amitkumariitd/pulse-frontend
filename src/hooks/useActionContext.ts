/**
 * useActionContext Hook
 *
 * Provides user action context to pass to API calls.
 * This helps backend understand which UI action triggered the API request.
 *
 * Usage:
 * ```tsx
 * const actionContext = useActionContext('OrderForm');
 *
 * // Pass to API call
 * await ordersApi.createOrder(data, {
 *   userActionContext: actionContext.create('place_order'),
 * });
 * ```
 *
 * @see src/types/contracts/user-actions.ts - User action contracts
 * @see contracts/standards/tracing/README.md - Tracing standard
 */

import { useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import type { UserActionContext } from '../types/contracts';

/**
 * Hook to create user action context for API calls
 *
 * @param componentName - Name of the component using this hook
 * @returns Object with helper methods to create action context
 */
export function useActionContext(componentName?: string) {
  const location = useLocation();

  /**
   * Create action context for any action
   *
   * @param action - Action identifier (e.g., 'place_order', 'cancel_order', 'retry_order')
   * @param metadata - Additional metadata
   * @returns UserActionContext object
   */
  const create = useCallback((
    action: string,
    metadata?: Record<string, any>
  ): UserActionContext => {
    return {
      action,
      component: componentName,
      page: location.pathname,
      metadata,
    };
  }, [componentName, location.pathname]);

  return {
    create,
  };
}

