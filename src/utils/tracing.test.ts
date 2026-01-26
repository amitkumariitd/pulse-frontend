import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  generateTraceId,
  generateRequestId,
  isValidTraceId,
  isValidRequestId,
  extractTimestamp,
} from './tracing';

describe('Tracing Utilities', () => {
  describe('generateTraceId', () => {
    it('should generate trace ID with correct format', () => {
      const traceId = generateTraceId();
      
      expect(traceId).toMatch(/^t\d{10}[0-9a-f]{12}$/);
      expect(traceId.length).toBe(23); // t + 10 digits + 12 hex chars
      expect(traceId[0]).toBe('t');
    });

    it('should generate unique trace IDs', () => {
      const id1 = generateTraceId();
      const id2 = generateTraceId();
      
      expect(id1).not.toBe(id2);
    });

    it('should include current timestamp', () => {
      const beforeTimestamp = Math.floor(Date.now() / 1000);
      const traceId = generateTraceId();
      const afterTimestamp = Math.floor(Date.now() / 1000);
      
      const extractedTimestamp = extractTimestamp(traceId);
      expect(extractedTimestamp).toBeGreaterThanOrEqual(beforeTimestamp);
      expect(extractedTimestamp).toBeLessThanOrEqual(afterTimestamp);
    });
  });

  describe('generateRequestId', () => {
    it('should generate request ID with correct format', () => {
      const requestId = generateRequestId();
      
      expect(requestId).toMatch(/^r\d{10}[0-9a-f]{12}$/);
      expect(requestId.length).toBe(23); // r + 10 digits + 12 hex chars
      expect(requestId[0]).toBe('r');
    });

    it('should generate unique request IDs', () => {
      const id1 = generateRequestId();
      const id2 = generateRequestId();
      
      expect(id1).not.toBe(id2);
    });

    it('should include current timestamp', () => {
      const beforeTimestamp = Math.floor(Date.now() / 1000);
      const requestId = generateRequestId();
      const afterTimestamp = Math.floor(Date.now() / 1000);
      
      const extractedTimestamp = extractTimestamp(requestId);
      expect(extractedTimestamp).toBeGreaterThanOrEqual(beforeTimestamp);
      expect(extractedTimestamp).toBeLessThanOrEqual(afterTimestamp);
    });
  });

  describe('isValidTraceId', () => {
    it('should validate correct trace ID format', () => {
      const validId = 't1735228800a1b2c3d4e5f6';
      expect(isValidTraceId(validId)).toBe(true);
    });

    it('should reject trace ID with wrong prefix', () => {
      expect(isValidTraceId('r1735228800a1b2c3d4e5f6')).toBe(false);
      expect(isValidTraceId('x1735228800a1b2c3d4e5f6')).toBe(false);
    });

    it('should reject trace ID with wrong timestamp length', () => {
      expect(isValidTraceId('t173522880a1b2c3d4e5f6')).toBe(false); // 9 digits
      expect(isValidTraceId('t17352288000a1b2c3d4e5f6')).toBe(false); // 11 digits
    });

    it('should reject trace ID with wrong hex length', () => {
      expect(isValidTraceId('t1735228800a1b2c3d4e5')).toBe(false); // 10 hex chars
      expect(isValidTraceId('t1735228800a1b2c3d4e5f6aa')).toBe(false); // 14 hex chars
    });

    it('should reject trace ID with uppercase hex', () => {
      expect(isValidTraceId('t1735228800A1B2C3D4E5F6')).toBe(false);
    });

    it('should reject trace ID with non-hex characters', () => {
      expect(isValidTraceId('t1735228800g1h2i3j4k5l6')).toBe(false);
    });

    it('should reject empty or invalid strings', () => {
      expect(isValidTraceId('')).toBe(false);
      expect(isValidTraceId('invalid')).toBe(false);
    });
  });

  describe('isValidRequestId', () => {
    it('should validate correct request ID format', () => {
      const validId = 'r1735228800f6e5d4c3b2a1';
      expect(isValidRequestId(validId)).toBe(true);
    });

    it('should reject request ID with wrong prefix', () => {
      expect(isValidRequestId('t1735228800f6e5d4c3b2a1')).toBe(false);
      expect(isValidRequestId('x1735228800f6e5d4c3b2a1')).toBe(false);
    });

    it('should reject request ID with wrong format', () => {
      expect(isValidRequestId('r173522880f6e5d4c3b2a1')).toBe(false); // 9 digits
      expect(isValidRequestId('r1735228800F6E5D4C3B2A1')).toBe(false); // uppercase
    });
  });

  describe('extractTimestamp', () => {
    it('should extract timestamp from trace ID', () => {
      const traceId = 't1735228800a1b2c3d4e5f6';
      const timestamp = extractTimestamp(traceId);
      
      expect(timestamp).toBe(1735228800);
    });

    it('should extract timestamp from request ID', () => {
      const requestId = 'r1735228800f6e5d4c3b2a1';
      const timestamp = extractTimestamp(requestId);
      
      expect(timestamp).toBe(1735228800);
    });

    it('should return null for invalid ID', () => {
      expect(extractTimestamp('')).toBe(null);
      expect(extractTimestamp('invalid')).toBe(null);
      expect(extractTimestamp('t')).toBe(null);
    });

    it('should return null for non-numeric timestamp', () => {
      expect(extractTimestamp('tabcdefghij123456789012')).toBe(null);
    });
  });
});

