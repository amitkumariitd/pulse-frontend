/**
 * PostHog Analytics Service
 *
 * Implementation for PostHog (open-source analytics).
 *
 * Setup:
 * 1. Install: npm install posthog-js
 * 2. Set VITE_POSTHOG_KEY and VITE_POSTHOG_HOST in .env
 * 3. Uncomment in src/services/analytics/index.ts
 *
 * Example .env:
 * VITE_POSTHOG_KEY=phc_xxxxxxxxxxxxx
 * VITE_POSTHOG_HOST=https://app.posthog.com
 *
 * @see src/types/contracts/analytics.ts - Analytics contracts
 * @see src/services/analytics/README.md - Analytics documentation
 */

import type { IAnalyticsService, UserProperties } from '../../types/contracts';
import { tracingContext } from '../../utils/tracingContext';

// Import PostHog (install with: npm install posthog-js)
// import posthog from 'posthog-js';

export class PostHogService implements IAnalyticsService {
  private apiKey: string;
  private host: string;
  private initialized = false;

  constructor(apiKey: string, host: string = 'https://app.posthog.com') {
    this.apiKey = apiKey;
    this.host = host;
  }

  init(): void {
    if (this.initialized || !this.apiKey) {
      return;
    }

    // Uncomment when posthog-js is installed:
    // posthog.init(this.apiKey, {
    //   api_host: this.host,
    //   autocapture: false, // We'll track manually
    //   capture_pageview: false, // We'll handle page views manually
    // });

    this.initialized = true;
    console.log('[Analytics] PostHog initialized');
  }

  track(event: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();

    // Uncomment when posthog-js is installed:
    // posthog.capture(event, {
    //   ...properties,
    //   trace_id: trace?.trace_id,
    //   request_id: trace?.request_id,
    // });

    // For now, just log
    console.log('[Analytics] PostHog track:', event, properties);
  }

  identify(userId: string, properties: UserProperties = {} as UserProperties): void {
    // Uncomment when posthog-js is installed:
    // posthog.identify(userId, properties);

    console.log('[Analytics] PostHog identify:', userId, properties);
  }

  page(page: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();

    // Uncomment when posthog-js is installed:
    // posthog.capture('$pageview', {
    //   $current_url: page,
    //   ...properties,
    //   trace_id: trace?.trace_id,
    // });

    console.log('[Analytics] PostHog page:', page, properties);
  }

  reset(): void {
    // Uncomment when posthog-js is installed:
    // posthog.reset();

    console.log('[Analytics] PostHog reset');
  }
}

