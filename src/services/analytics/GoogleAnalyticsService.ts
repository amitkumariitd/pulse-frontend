/**
 * Google Analytics Service
 *
 * Implementation for Google Analytics 4 (GA4).
 *
 * Setup:
 * 1. Add GA4 script to index.html
 * 2. Set VITE_GA_TRACKING_ID in .env
 * 3. Uncomment in src/services/analytics/index.ts
 *
 * Example .env:
 * VITE_GA_TRACKING_ID=G-XXXXXXXXXX
 *
 * @see src/types/contracts/analytics.ts - Analytics contracts
 * @see src/services/analytics/README.md - Analytics documentation
 */

import type { IAnalyticsService, UserProperties } from '../../types/contracts';
import { tracingContext } from '../../utils/tracingContext';

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

export class GoogleAnalyticsService implements IAnalyticsService {
  private trackingId: string;
  private initialized = false;

  constructor(trackingId: string) {
    this.trackingId = trackingId;
  }

  init(): void {
    if (this.initialized || !this.trackingId) {
      return;
    }

    // Load GA4 script
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${this.trackingId}`;
    document.head.appendChild(script);

    // Initialize dataLayer
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer!.push(arguments);
    };

    window.gtag('js', new Date());
    window.gtag('config', this.trackingId, {
      send_page_view: false, // We'll handle page views manually
    });

    this.initialized = true;
    console.log('[Analytics] Google Analytics initialized:', this.trackingId);
  }

  track(event: string, properties: Record<string, any> = {}): void {
    if (!window.gtag) {
      console.warn('[Analytics] Google Analytics not loaded');
      return;
    }

    const trace = tracingContext.getContext();

    window.gtag('event', event, {
      ...properties,
      trace_id: trace?.trace_id,
      request_id: trace?.request_id,
    });
  }

  identify(userId: string, properties: UserProperties = {} as UserProperties): void {
    if (!window.gtag) {
      console.warn('[Analytics] Google Analytics not loaded');
      return;
    }

    window.gtag('config', this.trackingId, {
      user_id: userId,
      user_properties: properties,
    });
  }

  page(page: string, properties: Record<string, any> = {}): void {
    if (!window.gtag) {
      console.warn('[Analytics] Google Analytics not loaded');
      return;
    }

    const trace = tracingContext.getContext();

    window.gtag('event', 'page_view', {
      page_path: page,
      ...properties,
      trace_id: trace?.trace_id,
    });
  }

  reset(): void {
    // GA4 doesn't have a built-in reset, but we can clear user_id
    if (!window.gtag) {
      return;
    }

    window.gtag('config', this.trackingId, {
      user_id: null,
    });
  }
}

