/**
 * Contracts - Central Export
 * 
 * All shared types and interfaces for the application.
 * Import from here instead of individual files.
 * 
 * Usage:
 * ```typescript
 * import type { TracingContext, UserActionContext, IAnalyticsService } from '@/types/contracts';
 * ```
 */

// Tracing contracts
export type {
  TracingHeaders,
  TracingContext,
} from './tracing';

export { TRACING_HEADER_NAMES } from './tracing';

// UI Events contracts
export type {
  UIEvent,
  UserProperties,
  IUIEventService,
} from './ui-events';

// Legacy exports for backward compatibility
export type { UIEvent as AnalyticsEvent, IUIEventService as IAnalyticsService } from './ui-events';

// User action contracts
export type {
  UserActionContext,
  TrackingMetadata,
} from './user-actions';

export { USER_ACTION_HEADER_NAMES } from './user-actions';

