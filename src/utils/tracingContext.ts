/**
 * Tracing context manager
 *
 * Maintains trace context across the application lifecycle.
 * Implements the distributed tracing standard for the frontend.
 *
 * @see contracts/standards/tracing/README.md - Tracing standard
 * @see src/types/contracts/tracing.ts - Tracing contracts
 */

import { generateTraceId, generateRequestId, generateSource } from './tracing';
import type { TracingContext, TracingHeaders } from '../types/contracts';

/**
 * Service name for this frontend application
 */
const SERVICE_NAME = 'PULSE-WEB';

/**
 * Global tracing context
 * Stores the current trace context for the application session
 */
class TracingContextManager {
  private context: TracingContext | null = null;

  /**
   * Initialize a new trace context
   * Called when the application starts or when starting a new trace
   * 
   * @param method HTTP method (e.g., 'GET', 'POST')
   * @param path Request path (e.g., '/api/orders')
   * @returns New tracing context
   */
  initializeContext(method: string = 'GET', path: string = '/'): TracingContext {
    const trace_id = generateTraceId();
    const request_id = generateRequestId();
    const source = generateSource(SERVICE_NAME, method, path);

    this.context = {
      trace_id,
      trace_source: source,
      request_id,
      request_source: source,
      span_source: source,
    };

    return this.context;
  }

  /**
   * Update context from API response headers
   * Called when receiving a response from the backend
   * 
   * @param headers Tracing headers from API response
   */
  updateFromHeaders(headers: TracingHeaders): void {
    if (!this.context) {
      // If no context exists, create one from headers
      if (headers.trace_id && headers.request_id) {
        this.context = {
          trace_id: headers.trace_id,
          trace_source: headers.trace_source || '',
          request_id: headers.request_id,
          request_source: headers.request_source || '',
          span_source: headers.span_source || '',
        };
      }
      return;
    }

    // Update existing context with response headers
    if (headers.trace_id) this.context.trace_id = headers.trace_id;
    if (headers.trace_source) this.context.trace_source = headers.trace_source;
    if (headers.request_id) this.context.request_id = headers.request_id;
    if (headers.request_source) this.context.request_source = headers.request_source;
    if (headers.span_source) this.context.span_source = headers.span_source;
  }

  /**
   * Get current tracing context
   * 
   * @returns Current tracing context or null if not initialized
   */
  getContext(): TracingContext | null {
    return this.context;
  }

  /**
   * Get current trace ID
   * 
   * @returns Current trace ID or null if not initialized
   */
  getTraceId(): string | null {
    return this.context?.trace_id || null;
  }

  /**
   * Get current request ID
   * 
   * @returns Current request ID or null if not initialized
   */
  getRequestId(): string | null {
    return this.context?.request_id || null;
  }

  /**
   * Clear the current context
   * Useful when starting a completely new trace
   */
  clearContext(): void {
    this.context = null;
  }

  /**
   * Create a new request context for a specific API call
   * Maintains the same trace_id but generates a new request_id
   * 
   * @param method HTTP method
   * @param path Request path
   * @returns New request context
   */
  createRequestContext(method: string, path: string): TracingContext {
    if (!this.context) {
      return this.initializeContext(method, path);
    }

    const request_id = generateRequestId();
    const request_source = generateSource(SERVICE_NAME, method, path);

    return {
      trace_id: this.context.trace_id,
      trace_source: this.context.trace_source,
      request_id,
      request_source,
      span_source: `${this.context.span_source}->${request_source}`,
    };
  }

  /**
   * Export context as HTTP headers
   * 
   * @returns Object with HTTP header names and values
   */
  toHeaders(): Record<string, string> {
    if (!this.context) {
      return {};
    }

    return {
      'X-Trace-Id': this.context.trace_id,
      'X-Trace-Source': this.context.trace_source,
      'X-Request-Id': this.context.request_id,
      'X-Request-Source': this.context.request_source,
      'X-Span-Source': this.context.span_source,
    };
  }
}

/**
 * Singleton instance of the tracing context manager
 */
export const tracingContext = new TracingContextManager();

