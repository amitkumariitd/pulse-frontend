/**
 * API client with tracing and error handling
 * From contracts/service-groups/pulse-frontend/services/pulse-web/contract.md
 */

import axios, { type AxiosInstance, AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { config } from '../config/env';
import { generateTraceId, generateRequestId } from '../utils/tracing';
import type { ApiError, TracingHeaders } from '../types/errors';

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

  // Request interceptor: Add tracing headers
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // Generate tracing IDs if not present
      if (!config.headers['X-Trace-Id']) {
        config.headers['X-Trace-Id'] = generateTraceId();
      }
      if (!config.headers['X-Request-Id']) {
        config.headers['X-Request-Id'] = generateRequestId();
      }

      // Log request (in development)
      if (import.meta.env.DEV) {
        console.log('[API Request]', {
          method: config.method?.toUpperCase(),
          url: config.url,
          trace_id: config.headers['X-Trace-Id'],
          request_id: config.headers['X-Request-Id'],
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
      // Extract tracing headers
      const tracingHeaders: TracingHeaders = {
        trace_id: response.headers['x-trace-id'],
        request_id: response.headers['x-request-id'],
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
          request_id: tracingHeaders.request_id,
        });
      }

      return response;
    },
    (error: AxiosError) => {
      // Extract tracing headers from error response
      const tracingHeaders: TracingHeaders = {
        trace_id: error.response?.headers['x-trace-id'],
        request_id: error.response?.headers['x-request-id'],
      };

      // Log error with tracing context
      if (error.response) {
        const apiError = error.response.data as ApiError;
        console.error('[API Error]', {
          status: error.response.status,
          code: apiError?.error?.code,
          message: apiError?.error?.message,
          trace_id: tracingHeaders.trace_id,
          request_id: tracingHeaders.request_id,
        });

        // Attach tracing headers to error
        if (apiError && typeof apiError === 'object') {
          (apiError as any)._tracing = tracingHeaders;
        }
      } else if (error.request) {
        console.error('[API Error] No response received', {
          url: error.config?.url,
          trace_id: tracingHeaders.trace_id,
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

