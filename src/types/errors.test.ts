import { describe, it, expect } from 'vitest';
import { getErrorMessage, ERROR_MESSAGES } from './errors';
import { ErrorCode } from './enums';

describe('Error Types', () => {
  describe('ERROR_MESSAGES', () => {
    it('should have messages for all error codes', () => {
      const errorCodes = Object.values(ErrorCode);
      
      errorCodes.forEach((code) => {
        expect(ERROR_MESSAGES[code]).toBeDefined();
        expect(ERROR_MESSAGES[code]).toBeTruthy();
        expect(typeof ERROR_MESSAGES[code]).toBe('string');
      });
    });

    it('should have user-friendly validation error messages', () => {
      expect(ERROR_MESSAGES[ErrorCode.INVALID_REQUEST]).toContain('check your input');
      expect(ERROR_MESSAGES[ErrorCode.INVALID_INSTRUMENT]).toContain('EXCHANGE:SYMBOL');
      expect(ERROR_MESSAGES[ErrorCode.INVALID_QUANTITY]).toContain('greater than 0');
      expect(ERROR_MESSAGES[ErrorCode.INVALID_SPLIT_CONFIG]).toContain('2-100');
      expect(ERROR_MESSAGES[ErrorCode.DUPLICATE_ORDER_UNIQUE_KEY]).toContain('already been submitted');
      expect(ERROR_MESSAGES[ErrorCode.UNAUTHORIZED]).toContain('log in');
    });

    it('should have user-friendly business error messages', () => {
      expect(ERROR_MESSAGES[ErrorCode.INSUFFICIENT_FUNDS]).toContain('Insufficient funds');
      expect(ERROR_MESSAGES[ErrorCode.MARKET_CLOSED]).toContain('Market is currently closed');
    });

    it('should have user-friendly system error messages', () => {
      expect(ERROR_MESSAGES[ErrorCode.INTERNAL_ERROR]).toContain('unexpected error');
      expect(ERROR_MESSAGES[ErrorCode.DATABASE_ERROR]).toContain('Database error');
      expect(ERROR_MESSAGES[ErrorCode.BROKER_ERROR]).toContain('Broker API error');
    });
  });

  describe('getErrorMessage', () => {
    it('should return correct message for valid error code', () => {
      const message = getErrorMessage(ErrorCode.INVALID_REQUEST);
      expect(message).toBe(ERROR_MESSAGES[ErrorCode.INVALID_REQUEST]);
    });

    it('should return default message for unknown error code', () => {
      const message = getErrorMessage('UNKNOWN_ERROR');
      expect(message).toBe('An unexpected error occurred');
    });

    it('should handle all error codes', () => {
      Object.values(ErrorCode).forEach((code) => {
        const message = getErrorMessage(code);
        expect(message).toBeTruthy();
        expect(typeof message).toBe('string');
      });
    });
  });
});

