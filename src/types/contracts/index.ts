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

// Analytics contracts
export type {
  AnalyticsEvent,
  UserProperties,
  IAnalyticsService,
} from './analytics';

// User action contracts
export type {
  UserActionContext,
  TrackingMetadata,
} from './user-actions';

export { USER_ACTION_HEADER_NAMES } from './user-actions';

