/**
 * UI Event Service Types
 *
 * DEPRECATED: Use src/types/contracts/ui-events.ts instead.
 * This file re-exports from contracts for backward compatibility.
 *
 * @see src/types/contracts/ui-events.ts
 */

export type {
  UIEvent,
  UserProperties,
  IUIEventService,
} from '../../types/contracts';

// Legacy exports for backward compatibility
export type {
  UIEvent as AnalyticsEvent,
  IUIEventService as IAnalyticsService,
} from '../../types/contracts';

