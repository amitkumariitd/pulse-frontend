/**
 * Distributed Tracing Contracts
 *
 * Frontend implementation of the distributed tracing standard.
 *
 * @see contracts/standards/tracing/README.md - Full tracing specification
 *
 * ## Overview
 *
 * Distributed tracing allows us to follow a single request across:
 * - Frontend (PULSE-WEB)
 * - API Gateway (GAPI)
 * - Backend services (PULSE, BROKER, etc.)
 * - Asynchronous systems (Kafka)
 * - Databases
 *
 * ## Core Identifiers
 *
 * | Identifier      | Description                                    | Format                    |
 * |-----------------|------------------------------------------------|---------------------------|
 * | trace_id        | Global trace identifier                        | t{timestamp}{12-hex}      |
 * | trace_source    | Origin of the trace                            | SERVICE:METHOD/path       |
 * | request_id      | Synchronous request identifier                 | r{timestamp}{12-hex}      |
 * | request_source  | Origin of the request                          | SERVICE:METHOD/path       |
 * | span_source     | Service call path (logging only)               | SERVICE->SERVICE->...     |
 *
 * ## Example Flow
 *
 * ```
 * Frontend (PULSE-WEB):
 *   trace_id: t1735228800a1b2c3d4e5f6
 *   trace_source: PULSE-WEB:POST/api/orders
 *   request_id: r1735228800f6e5d4c3b2a1
 *   request_source: PULSE-WEB:POST/api/orders
 *   span_source: PULSE-WEB:POST/api/orders
 *
 * API Gateway (GAPI):
 *   trace_id: t1735228800a1b2c3d4e5f6  (same)
 *   trace_source: PULSE-WEB:POST/api/orders  (same)
 *   request_id: r1735228801a2b3c4d5e6f7  (new)
 *   request_source: GAPI:POST/api/orders
 *   span_source: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders
 *
 * Backend (PULSE):
 *   trace_id: t1735228800a1b2c3d4e5f6  (same)
 *   trace_source: PULSE-WEB:POST/api/orders  (same)
 *   request_id: r1735228802b3c4d5e6f7a8  (new)
 *   request_source: PULSE:POST/internal/orders
 *   span_source: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders
 * ```
 *
 * ## HTTP Headers
 *
 * These identifiers are passed via HTTP headers:
 * - X-Trace-Id
 * - X-Trace-Source
 * - X-Request-Id
 * - X-Request-Source
 * - X-Span-Source
 */

/**
 * Tracing headers sent/received in HTTP requests
 *
 * @see contracts/standards/tracing/README.md
 */
export interface TracingHeaders {
  /**
   * Trace identifier (format: t{timestamp}{12-hex})
   * Example: t1735228800a1b2c3d4e5f6
   */
  trace_id?: string;

  /**
   * Origin of the trace (format: SERVICE:METHOD/path)
   * Example: PULSE-WEB:POST/api/orders
   */
  trace_source?: string;

  /**
   * Request identifier (format: r{timestamp}{12-hex})
   * Example: r1735228800f6e5d4c3b2a1
   */
  request_id?: string;

  /**
   * Origin of the request (format: SERVICE:METHOD/path)
   * Example: PULSE-WEB:POST/api/orders
   */
  request_source?: string;

  /**
   * Service call path (for logging only, not stored in DB)
   * Example: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders
   */
  span_source?: string;
}

/**
 * Tracing context maintained in the frontend application
 *
 * This context is:
 * - Initialized when the app starts (or on first API call)
 * - Updated with each API response
 * - Included in all outgoing API requests
 * - Included in all analytics events
 *
 * @see contracts/standards/tracing/README.md
 */
export interface TracingContext {
  /** Trace identifier */
  trace_id: string;
  /** Origin of the trace */
  trace_source: string;
  /** Request identifier */
  request_id: string;
  /** Origin of the request */
  request_source: string;
  /** Service call path */
  span_source: string;
}

/**
 * HTTP header names for tracing
 *
 * Maps TracingContext fields to HTTP header names.
 *
 * @see contracts/standards/tracing/README.md
 */
export const TRACING_HEADER_NAMES = {
  TRACE_ID: 'X-Trace-Id',
  TRACE_SOURCE: 'X-Trace-Source',
  REQUEST_ID: 'X-Request-Id',
  REQUEST_SOURCE: 'X-Request-Source',
  SPAN_SOURCE: 'X-Span-Source',
} as const;

