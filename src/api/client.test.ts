import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { apiClient, extractTracingHeaders } from './client';
import { isValidTraceId, isValidRequestId } from '../utils/tracing';

describe('API Client', () => {
  let mock: MockAdapter;

  beforeEach(() => {
    mock = new MockAdapter(apiClient);
  });

  afterEach(() => {
    mock.restore();
  });

  describe('Request Interceptor', () => {
    it('should add X-Trace-Id header if not present', async () => {
      mock.onGet('/test').reply((config) => {
        expect(config.headers?.['X-Trace-Id']).toBeDefined();
        expect(isValidTraceId(config.headers?.['X-Trace-Id'] as string)).toBe(true);
        return [200, { success: true }];
      });

      await apiClient.get('/test');
    });

    it('should add X-Request-Id header if not present', async () => {
      mock.onGet('/test').reply((config) => {
        expect(config.headers?.['X-Request-Id']).toBeDefined();
        expect(isValidRequestId(config.headers?.['X-Request-Id'] as string)).toBe(true);
        return [200, { success: true }];
      });

      await apiClient.get('/test');
    });

    it('should preserve existing X-Trace-Id header', async () => {
      const customTraceId = 't1735228800a1b2c3d4e5f6';
      
      mock.onGet('/test').reply((config) => {
        expect(config.headers?.['X-Trace-Id']).toBe(customTraceId);
        return [200, { success: true }];
      });

      await apiClient.get('/test', {
        headers: { 'X-Trace-Id': customTraceId },
      });
    });

    it('should preserve existing X-Request-Id header', async () => {
      const customRequestId = 'r1735228800f6e5d4c3b2a1';
      
      mock.onGet('/test').reply((config) => {
        expect(config.headers?.['X-Request-Id']).toBe(customRequestId);
        return [200, { success: true }];
      });

      await apiClient.get('/test', {
        headers: { 'X-Request-Id': customRequestId },
      });
    });

    it('should set Content-Type to application/json', async () => {
      mock.onPost('/test').reply((config) => {
        expect(config.headers?.['Content-Type']).toBe('application/json');
        return [200, { success: true }];
      });

      await apiClient.post('/test', { data: 'test' });
    });
  });

  describe('Response Interceptor', () => {
    it('should extract tracing headers from successful response', async () => {
      const traceId = 't1735228800a1b2c3d4e5f6';
      const requestId = 'r1735228800f6e5d4c3b2a1';

      mock.onGet('/test').reply(200, { success: true }, {
        'x-trace-id': traceId,
        'x-request-id': requestId,
      });

      const response = await apiClient.get('/test');
      const tracingHeaders = extractTracingHeaders(response.data);

      expect(tracingHeaders.trace_id).toBe(traceId);
      expect(tracingHeaders.request_id).toBe(requestId);
    });

    it('should attach tracing headers to response data', async () => {
      const traceId = 't1735228800a1b2c3d4e5f6';
      const requestId = 'r1735228800f6e5d4c3b2a1';

      mock.onGet('/test').reply(200, { data: 'test' }, {
        'x-trace-id': traceId,
        'x-request-id': requestId,
      });

      const response = await apiClient.get('/test');

      expect(response.data._tracing).toBeDefined();
      expect(response.data._tracing.trace_id).toBe(traceId);
      expect(response.data._tracing.request_id).toBe(requestId);
    });
  });

  describe('Error Handling', () => {
    it('should extract tracing headers from error response', async () => {
      const traceId = 't1735228800a1b2c3d4e5f6';
      const requestId = 'r1735228800f6e5d4c3b2a1';

      mock.onGet('/test').reply(400, {
        error: {
          code: 'INVALID_REQUEST',
          message: 'Invalid request',
          details: {},
        },
      }, {
        'x-trace-id': traceId,
        'x-request-id': requestId,
      });

      try {
        await apiClient.get('/test');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        const apiError = error.response.data;
        const tracingHeaders = extractTracingHeaders(apiError);

        expect(tracingHeaders.trace_id).toBe(traceId);
        expect(tracingHeaders.request_id).toBe(requestId);
      }
    });

    it('should handle network errors gracefully', async () => {
      mock.onGet('/test').networkError();

      try {
        await apiClient.get('/test');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.message).toContain('Network Error');
      }
    });

    it('should handle timeout errors', async () => {
      mock.onGet('/test').timeout();

      try {
        await apiClient.get('/test');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.code).toBe('ECONNABORTED');
      }
    });
  });
});

