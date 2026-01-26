/**
 * User Action Context Contracts
 *
 * TypeScript implementation of the user action context standard.
 *
 * @see contracts/standards/user-actions/README.md - User action standard
 * @see contracts/standards/tracing/README.md - Tracing standard
 * @see src/hooks/useActionContext.ts - Implementation
 *
 * ## Purpose
 *
 * When a user clicks a button or submits a form, we pass action context
 * to the backend via HTTP headers. This enables:
 *
 * 1. **Better Logging** - Backend knows which UI action triggered the request
 * 2. **Action-Specific Logic** - Different rate limits, validation rules
 * 3. **Security Monitoring** - Detect suspicious patterns
 * 4. **Analytics** - Track which UI actions cause errors
 * 5. **Audit Trail** - Store in database for compliance
 *
 * ## HTTP Headers
 *
 * User action context is sent via these headers:
 * - X-User-Action: Action identifier (required)
 * - X-User-Component: Component name (optional)
 * - X-User-Page: Current page/route (optional)
 * - X-User-Metadata: Additional metadata as JSON (optional)
 *
 * ## Integration with Tracing
 *
 * User action context is sent alongside tracing headers:
 *
 * ```
 * Tracing Headers (contracts/standards/tracing/README.md):
 *   X-Trace-Id: t1735228800a1b2c3d4e5f6
 *   X-Request-Id: r1735228800f6e5d4c3b2a1
 *   X-Trace-Source: PULSE-WEB:POST/api/orders
 *
 * User Action Headers (this contract):
 *   X-User-Action: place_order
 *   X-User-Component: OrderForm
 *   X-User-Page: /trading/orders
 *   X-User-Metadata: {"instrument":"NSE:RELIANCE"}
 * ```
 *
 * This gives backend complete context:
 * - **What happened**: place_order (user action)
 * - **Where**: OrderForm on /trading/orders (UI location)
 * - **When**: t1735228800... (trace_id timestamp)
 * - **Context**: instrument=NSE:RELIANCE (metadata)
 */

/**
 * User action context for API requests
 * 
 * This context is passed to the backend via HTTP headers:
 * - X-User-Action: action identifier
 * - X-User-Component: component name
 * - X-User-Page: current page/route
 * - X-User-Metadata: additional metadata (JSON)
 * 
 * Example:
 * ```typescript
 * const context: UserActionContext = {
 *   action: 'place_order',
 *   component: 'OrderForm',
 *   page: '/trading/orders',
 *   metadata: { instrument: 'NSE:RELIANCE' }
 * };
 * ```
 */
export interface UserActionContext {
  /** Action identifier (e.g., 'place_order', 'cancel_order', 'retry_order') */
  action: string;
  /** Component that triggered the action */
  component?: string;
  /** Current page/route */
  page?: string;
  /** Additional metadata */
  metadata?: Record<string, any>;
}

/**
 * HTTP headers for user action context
 */
export const USER_ACTION_HEADER_NAMES = {
  ACTION: 'X-User-Action',
  COMPONENT: 'X-User-Component',
  PAGE: 'X-User-Page',
  METADATA: 'X-User-Metadata',
} as const;

/**
 * Tracking metadata for analytics
 * 
 * Used by useTrackedAction hook to track user interactions.
 * Similar to UserActionContext but used for analytics instead of API calls.
 */
export interface TrackingMetadata {
  /** Action identifier */
  action: string;
  /** Component name */
  component?: string;
  /** Additional properties */
  [key: string]: any;
}

