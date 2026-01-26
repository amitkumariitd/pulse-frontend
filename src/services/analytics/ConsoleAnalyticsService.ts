/**
 * Console Analytics Service (Dummy Implementation)
 *
 * Logs analytics events to the browser console.
 * Perfect for development and testing.
 *
 * Replace with real analytics service in production:
 * - GoogleAnalyticsService
 * - MixpanelService
 * - PostHogService
 * - SegmentService
 * - Custom backend analytics
 *
 * @see src/types/contracts/analytics.ts - Analytics contracts
 * @see src/services/analytics/README.md - Analytics documentation
 */

import type { IAnalyticsService, UserProperties } from '../../types/contracts';
import { tracingContext } from '../../utils/tracingContext';

export class ConsoleAnalyticsService implements IAnalyticsService {
  private userId: string | null = null;
  private sessionId: string;

  constructor() {
    // Generate a session ID
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  init(): void {
    console.log('[Analytics] Console Analytics Service initialized');
    console.log('[Analytics] Session ID:', this.sessionId);
  }

  track(event: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();
    
    const analyticsEvent = {
      event,
      properties: {
        ...properties,
        // Automatically include tracing context
        trace_id: trace?.trace_id,
        request_id: trace?.request_id,
        // Session info
        session_id: this.sessionId,
        user_id: this.userId,
        // Metadata
        timestamp: new Date().toISOString(),
        url: window.location.href,
        referrer: document.referrer,
      },
    };

    // Log to console in a nice format
    console.log(
      `%c[Analytics] ${event}`,
      'color: #9B59B6; font-weight: bold',
      analyticsEvent.properties
    );

    // In production, send to analytics service:
    // this.sendToBackend(analyticsEvent);
  }

  identify(userId: string, properties: UserProperties = {} as UserProperties): void {
    this.userId = userId;

    console.log(
      '%c[Analytics] User Identified',
      'color: #3498DB; font-weight: bold',
      {
        user_id: userId,
        ...properties,
        session_id: this.sessionId,
      }
    );

    // In production, send to analytics service:
    // this.sendIdentifyToBackend(userId, properties);
  }

  page(page: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();

    console.log(
      '%c[Analytics] Page View',
      'color: #2ECC71; font-weight: bold',
      {
        page,
        ...properties,
        trace_id: trace?.trace_id,
        session_id: this.sessionId,
        user_id: this.userId,
        timestamp: new Date().toISOString(),
      }
    );

    // In production, send to analytics service:
    // this.sendPageViewToBackend(page, properties);
  }

  reset(): void {
    console.log(
      '%c[Analytics] User Reset (Logout)',
      'color: #E74C3C; font-weight: bold',
      {
        previous_user_id: this.userId,
        session_id: this.sessionId,
      }
    );

    this.userId = null;

    // In production, reset analytics service:
    // this.resetAnalyticsService();
  }

  /**
   * Example: Send to backend analytics endpoint
   * Uncomment and implement when ready
   */
  // private async sendToBackend(event: any): Promise<void> {
  //   try {
  //     await fetch('/api/analytics/track', {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify(event),
  //     });
  //   } catch (error) {
  //     // Fail silently - don't break user experience
  //     console.error('[Analytics] Failed to send event:', error);
  //   }
  // }
}

