/**
 * UI Events Contracts
 *
 * TypeScript implementation of the UI events standard.
 *
 * @see contracts/standards/ui-events/README.md - UI events standard
 * @see contracts/standards/tracing/README.md - Tracing standard
 * @see src/services/ui-events/README.md - Implementation guide
 *
 * ## Overview
 *
 * Provider-agnostic interface for tracking UI events and user interactions.
 * All UI event providers MUST implement IUIEventService.
 *
 * **Note:** This is for technical UI event tracking, not product/business analytics.
 *
 * ## Integration with Tracing
 *
 * All UI events automatically include tracing context:
 * - trace_id: Links UI events to API calls
 * - request_id: Links to specific requests
 * - session_id: Groups events by user session
 *
 * This allows correlation between:
 * - User interactions (UI events)
 * - API calls (tracing)
 * - Backend logs (tracing)
 * - Database records (tracing)
 */

/**
 * UI Event
 *
 * Represents a single user interaction or UI event to be tracked.
 */
export interface UIEvent {
  /** Event name (e.g., 'order_placed', 'button_clicked') */
  event: string;
  /** Event properties/metadata */
  properties?: Record<string, any>;
  /** User ID (if available) */
  userId?: string;
  /** Session ID */
  sessionId?: string;
  /** Timestamp (auto-generated if not provided) */
  timestamp?: string;
}

/**
 * User properties for identification
 * 
 * Used when identifying a user in the analytics system.
 */
export interface UserProperties {
  userId: string;
  email?: string;
  name?: string;
  [key: string]: any;
}

/**
 * UI Event Service Interface
 *
 * All UI event providers must implement this interface.
 * This allows easy swapping between different providers
 * (Google Analytics, PostHog, Mixpanel, custom backend, etc.)
 *
 * **Note:** This is for technical UI event tracking, not product/business analytics.
 */
export interface IUIEventService {
  /**
   * Track an event
   * @param event - Event name
   * @param properties - Event properties
   */
  track(event: string, properties?: Record<string, any>): void;

  /**
   * Identify a user
   * @param userId - User ID
   * @param properties - User properties
   */
  identify(userId: string, properties?: UserProperties): void;

  /**
   * Track a page view
   * @param page - Page path
   * @param properties - Additional properties
   */
  page(page: string, properties?: Record<string, any>): void;

  /**
   * Reset user identity (on logout)
   */
  reset(): void;

  /**
   * Initialize the analytics service
   */
  init(): void;
}

