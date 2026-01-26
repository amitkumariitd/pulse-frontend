/**
 * API client with tracing and error handling
 *
 * @see contracts/service-groups/pulse-frontend/services/pulse-web/contract.md
 * @see contracts/standards/tracing/README.md - Tracing standard
 */

import axios, { type AxiosInstance, AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { config } from '../config/env';
import { generateTraceId, generateRequestId, generateSource, buildSpanSource } from '../utils/tracing';
import type { ApiError, TracingHeaders } from '../types/errors';
import type { UserActionContext } from '../types/contracts';

/**
 * Service name for this frontend application
 */
const SERVICE_NAME = 'PULSE-WEB';

/**
 * Re-export UserActionContext for backward compatibility
 *
 * @see src/types/contracts/user-actions.ts
 */
export type { UserActionContext } from '../types/contracts';

/**
 * Create axios instance with base configuration
 */
function createAxiosInstance(): AxiosInstance {
  const instance = axios.create({
    baseURL: config.apiBaseUrl,
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds
  });

  // Request interceptor: Add tracing headers and user action context
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const method = config.method?.toUpperCase() || 'GET';
      const path = config.url || '/';

      // Generate trace_id if not present (start of trace)
      if (!config.headers['X-Trace-Id']) {
        config.headers['X-Trace-Id'] = generateTraceId();
      }

      // Generate trace_source if not present (origin of trace)
      if (!config.headers['X-Trace-Source']) {
        config.headers['X-Trace-Source'] = generateSource(SERVICE_NAME, method, path);
      }

      // Generate request_id for this specific request
      if (!config.headers['X-Request-Id']) {
        config.headers['X-Request-Id'] = generateRequestId();
      }

      // Set request_source (current service and endpoint)
      if (!config.headers['X-Request-Source']) {
        config.headers['X-Request-Source'] = generateSource(SERVICE_NAME, method, path);
      }

      // Build span_source (service call chain)
      const parentSpanSource = config.headers['X-Span-Source'] as string | undefined;
      const currentSource = config.headers['X-Request-Source'] as string;
      config.headers['X-Span-Source'] = buildSpanSource(parentSpanSource, currentSource);

      // Add user action context headers if provided
      const actionContext = (config as any).userActionContext as UserActionContext | undefined;
      if (actionContext) {
        if (actionContext.action) {
          config.headers['X-User-Action'] = actionContext.action;
        }
        if (actionContext.component) {
          config.headers['X-User-Component'] = actionContext.component;
        }
        if (actionContext.page) {
          config.headers['X-User-Page'] = actionContext.page;
        }
        if (actionContext.metadata) {
          // Serialize metadata as JSON string
          config.headers['X-User-Metadata'] = JSON.stringify(actionContext.metadata);
        }
      }

      // Log request (in development)
      if (import.meta.env.DEV) {
        console.log('[API Request]', {
          method,
          url: path,
          trace_id: config.headers['X-Trace-Id'],
          trace_source: config.headers['X-Trace-Source'],
          request_id: config.headers['X-Request-Id'],
          request_source: config.headers['X-Request-Source'],
          span_source: config.headers['X-Span-Source'],
          user_action: config.headers['X-User-Action'],
          user_component: config.headers['X-User-Component'],
          user_page: config.headers['X-User-Page'],
        });
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor: Extract tracing headers and handle errors
  instance.interceptors.response.use(
    (response) => {
      // Extract all tracing headers from response
      const tracingHeaders: TracingHeaders = {
        trace_id: response.headers['x-trace-id'],
        trace_source: response.headers['x-trace-source'],
        request_id: response.headers['x-request-id'],
        request_source: response.headers['x-request-source'],
        span_source: response.headers['x-span-source'],
      };

      // Attach tracing headers to response data
      if (response.data && typeof response.data === 'object') {
        response.data._tracing = tracingHeaders;
      }

      // Log response (in development)
      if (import.meta.env.DEV) {
        console.log('[API Response]', {
          status: response.status,
          url: response.config.url,
          trace_id: tracingHeaders.trace_id,
          trace_source: tracingHeaders.trace_source,
          request_id: tracingHeaders.request_id,
          request_source: tracingHeaders.request_source,
          span_source: tracingHeaders.span_source,
        });
      }

      return response;
    },
    (error: AxiosError) => {
      // Extract all tracing headers from error response
      const tracingHeaders: TracingHeaders = {
        trace_id: error.response?.headers['x-trace-id'],
        trace_source: error.response?.headers['x-trace-source'],
        request_id: error.response?.headers['x-request-id'],
        request_source: error.response?.headers['x-request-source'],
        span_source: error.response?.headers['x-span-source'],
      };

      // Log error with full tracing context
      if (error.response) {
        const apiError = error.response.data as ApiError;
        console.error('[API Error]', {
          status: error.response.status,
          code: apiError?.error?.code,
          message: apiError?.error?.message,
          trace_id: tracingHeaders.trace_id,
          trace_source: tracingHeaders.trace_source,
          request_id: tracingHeaders.request_id,
          request_source: tracingHeaders.request_source,
          span_source: tracingHeaders.span_source,
        });

        // Attach tracing headers to error
        if (apiError && typeof apiError === 'object') {
          (apiError as any)._tracing = tracingHeaders;
        }
      } else if (error.request) {
        console.error('[API Error] No response received', {
          url: error.config?.url,
          trace_id: tracingHeaders.trace_id,
          trace_source: tracingHeaders.trace_source,
          request_id: tracingHeaders.request_id,
        });
      } else {
        console.error('[API Error] Request setup failed', {
          message: error.message,
        });
      }

      return Promise.reject(error);
    }
  );

  return instance;
}

/**
 * API client instance
 */
export const apiClient = createAxiosInstance();

/**
 * Helper to extract tracing headers from response or error
 */
export function extractTracingHeaders(data: any): TracingHeaders {
  return data?._tracing || {};
}

