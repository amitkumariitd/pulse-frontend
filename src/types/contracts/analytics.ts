/**
 * Analytics Contracts
 *
 * TypeScript implementation of the analytics standard.
 *
 * @see contracts/standards/analytics/README.md - Analytics standard
 * @see contracts/standards/tracing/README.md - Tracing standard
 * @see src/services/analytics/README.md - Implementation guide
 *
 * ## Overview
 *
 * Provider-agnostic interface for analytics tracking.
 * All analytics providers MUST implement IAnalyticsService.
 *
 * ## Integration with Tracing
 *
 * All analytics events automatically include tracing context:
 * - trace_id: Links analytics events to API calls
 * - request_id: Links to specific requests
 * - session_id: Groups events by user session
 *
 * This allows correlation between:
 * - User actions (analytics)
 * - API calls (tracing)
 * - Backend logs (tracing)
 * - Database records (tracing)
 */

/**
 * Analytics event
 * 
 * Represents a single user action or system event to be tracked.
 */
export interface AnalyticsEvent {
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
 * Analytics service interface
 * 
 * All analytics providers must implement this interface.
 * This allows easy swapping between different analytics services
 * (Google Analytics, PostHog, Mixpanel, custom backend, etc.)
 */
export interface IAnalyticsService {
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

