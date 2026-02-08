/**
 * useTrackedAction Hook
 *
 * Track user interactions with distributed tracing context.
 * Automatically includes trace_id and request_id in all tracked events.
 *
 * Usage:
 * ```tsx
 * const { track } = useTrackedAction();
 *
 * track({
 *   action: 'button_click',
 *   button_id: 'place_order',
 *   component: 'OrderForm',
 * });
 * ```
 *
 * @see src/types/contracts/analytics.ts - Analytics contracts
 * @see src/types/contracts/user-actions.ts - Tracking metadata
 * @see contracts/standards/tracing/README.md - Tracing standard
 */

import { useCallback } from 'react';
import { analytics } from '../services/ui-events';
import type { TrackingMetadata } from '../types/contracts';

/**
 * Re-export TrackingMetadata for backward compatibility
 */
export type { TrackingMetadata } from '../types/contracts';

/**
 * Hook for tracking user actions with tracing context
 */
export function useTrackedAction() {
  /**
   * Track a user action
   *
   * @param metadata - Event metadata (action, component, etc.)
   * @param callback - Optional callback to execute after tracking
   */
  const track = useCallback((metadata: TrackingMetadata, callback?: () => void) => {
    // Send to analytics service (automatically includes trace_id)
    analytics.track(metadata.action, metadata);

    // Execute the callback
    callback?.();
  }, []);

  /**
   * Track a button click
   * Convenience method for the most common tracking use case
   * 
   * @param buttonId - Unique identifier for the button
   * @param metadata - Additional metadata
   * @param callback - Optional callback to execute after tracking
   */
  const trackClick = useCallback((
    buttonId: string,
    metadata: Omit<TrackingMetadata, 'action' | 'button_id'> = {},
    callback?: () => void
  ) => {
    track({
      action: 'button_click',
      button_id: buttonId,
      ...metadata,
    }, callback);
  }, [track]);

  /**
   * Track a form submission
   * 
   * @param formId - Unique identifier for the form
   * @param metadata - Additional metadata
   * @param callback - Optional callback to execute after tracking
   */
  const trackFormSubmit = useCallback((
    formId: string,
    metadata: Omit<TrackingMetadata, 'action' | 'form_id'> = {},
    callback?: () => void
  ) => {
    track({
      action: 'form_submit',
      form_id: formId,
      ...metadata,
    }, callback);
  }, [track]);

  /**
   * Track a form field change
   * 
   * @param formId - Unique identifier for the form
   * @param fieldName - Name of the field that changed
   * @param metadata - Additional metadata
   */
  const trackFieldChange = useCallback((
    formId: string,
    fieldName: string,
    metadata: Omit<TrackingMetadata, 'action' | 'form_id' | 'field'> = {}
  ) => {
    track({
      action: 'form_field_change',
      form_id: formId,
      field: fieldName,
      ...metadata,
    });
  }, [track]);

  /**
   * Track an error interaction (retry, dismiss, etc.)
   * 
   * @param errorCode - Error code from the API
   * @param interactionType - Type of interaction (retry, dismiss, etc.)
   * @param metadata - Additional metadata
   * @param callback - Optional callback to execute after tracking
   */
  const trackErrorInteraction = useCallback((
    errorCode: string,
    interactionType: 'retry' | 'dismiss' | 'copy' | 'view_details',
    metadata: Omit<TrackingMetadata, 'action' | 'error_code' | 'interaction'> = {},
    callback?: () => void
  ) => {
    track({
      action: 'error_interaction',
      error_code: errorCode,
      interaction: interactionType,
      ...metadata,
    }, callback);
  }, [track]);

  return {
    track,
    trackClick,
    trackFormSubmit,
    trackFieldChange,
    trackErrorInteraction,
  };
}

