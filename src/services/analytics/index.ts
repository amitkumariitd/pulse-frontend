/**
 * Analytics Service
 * 
 * Central analytics service for the application.
 * Easy to swap implementations by changing the import.
 * 
 * Usage:
 * ```typescript
 * import { analytics } from '@/services/analytics';
 * 
 * analytics.track('order_placed', { order_id: '123' });
 * analytics.identify('user_123', { email: 'user@example.com' });
 * analytics.page('/orders');
 * ```
 */

import { ConsoleAnalyticsService } from './ConsoleAnalyticsService';
import type { IAnalyticsService } from './types';

// TODO: Replace with real analytics service in production
// import { GoogleAnalyticsService } from './GoogleAnalyticsService';
// import { MixpanelService } from './MixpanelService';
// import { PostHogService } from './PostHogService';

/**
 * Create analytics service instance
 * 
 * To switch to a different analytics provider:
 * 1. Create a new service class that implements IAnalyticsService
 * 2. Replace ConsoleAnalyticsService with your service
 * 3. That's it! All tracking calls will use the new service
 */
function createAnalyticsService(): IAnalyticsService {
  // Development: Use console logging
  if (import.meta.env.DEV) {
    return new ConsoleAnalyticsService();
  }

  // Production: Use real analytics service
  // Uncomment and configure your preferred service:
  
  // return new GoogleAnalyticsService(import.meta.env.VITE_GA_TRACKING_ID);
  // return new MixpanelService(import.meta.env.VITE_MIXPANEL_TOKEN);
  // return new PostHogService(import.meta.env.VITE_POSTHOG_KEY);
  
  // For now, use console in production too
  return new ConsoleAnalyticsService();
}

/**
 * Singleton analytics service instance
 */
export const analytics = createAnalyticsService();

// Initialize on import
analytics.init();

// Export types for convenience
export type { IAnalyticsService, AnalyticsEvent, UserProperties } from './types';

