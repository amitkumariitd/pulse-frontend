/**
 * Backend Analytics Service
 *
 * Sends analytics events to your own backend API.
 * Perfect for custom analytics or when you want full control.
 *
 * Setup:
 * 1. Create backend endpoint: POST /api/analytics/track
 * 2. Uncomment in src/services/analytics/index.ts
 *
 * @see src/types/contracts/analytics.ts - Analytics contracts
 * @see src/services/analytics/README.md - Analytics documentation
 */

import type { IAnalyticsService, UserProperties } from '../../types/contracts';
import { tracingContext } from '../../utils/tracingContext';

export class BackendAnalyticsService implements IAnalyticsService {
  private endpoint: string;
  private userId: string | null = null;
  private sessionId: string;

  constructor(endpoint: string = '/api/analytics') {
    this.endpoint = endpoint;
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  init(): void {
    console.log('[Analytics] Backend Analytics Service initialized');
  }

  track(event: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();

    const payload = {
      event,
      properties: {
        ...properties,
        trace_id: trace?.trace_id,
        request_id: trace?.request_id,
        session_id: this.sessionId,
        user_id: this.userId,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        referrer: document.referrer,
      },
    };

    this.send(`${this.endpoint}/track`, payload);
  }

  identify(userId: string, properties: UserProperties = {} as UserProperties): void {
    this.userId = userId;

    const payload = {
      user_id: userId,
      properties: {
        ...properties,
        session_id: this.sessionId,
        timestamp: new Date().toISOString(),
      },
    };

    this.send(`${this.endpoint}/identify`, payload);
  }

  page(page: string, properties: Record<string, any> = {}): void {
    const trace = tracingContext.getContext();

    const payload = {
      page,
      properties: {
        ...properties,
        trace_id: trace?.trace_id,
        session_id: this.sessionId,
        user_id: this.userId,
        timestamp: new Date().toISOString(),
      },
    };

    this.send(`${this.endpoint}/page`, payload);
  }

  reset(): void {
    const payload = {
      previous_user_id: this.userId,
      session_id: this.sessionId,
      timestamp: new Date().toISOString(),
    };

    this.send(`${this.endpoint}/reset`, payload);
    this.userId = null;
  }

  /**
   * Send data to backend
   * Fails silently to not break user experience
   */
  private async send(url: string, data: any): Promise<void> {
    try {
      await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        // Don't wait for response
        keepalive: true,
      });
    } catch (error) {
      // Fail silently - analytics should never break the app
      if (import.meta.env.DEV) {
        console.error('[Analytics] Failed to send event:', error);
      }
    }
  }
}

