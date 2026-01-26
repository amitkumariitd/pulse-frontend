import { describe, it, expect } from 'vitest';
import {
  validateInstrument,
  validateQuantity,
  validateNumSplits,
  validateDuration,
  validateOrderUniqueKey,
  validateOrderRequest,
} from './validation';
import { OrderSide } from '../types/enums';

describe('Validation Utilities', () => {
  describe('validateInstrument', () => {
    it('should accept valid NSE instrument', () => {
      expect(validateInstrument('NSE:RELIANCE')).toBeNull();
      expect(validateInstrument('NSE:TCS')).toBeNull();
      expect(validateInstrument('NSE:INFY')).toBeNull();
    });

    it('should accept valid BSE instrument', () => {
      expect(validateInstrument('BSE:RELIANCE')).toBeNull();
      expect(validateInstrument('BSE:TCS')).toBeNull();
    });

    it('should reject empty instrument', () => {
      expect(validateInstrument('')).toBeTruthy();
      expect(validateInstrument('   ')).toBeTruthy();
    });

    it('should reject invalid format', () => {
      expect(validateInstrument('RELIANCE')).toBeTruthy();
      expect(validateInstrument('NSE-RELIANCE')).toBeTruthy();
      expect(validateInstrument('nse:reliance')).toBeTruthy(); // lowercase
    });

    it('should reject unsupported exchange', () => {
      expect(validateInstrument('NYSE:AAPL')).toBeTruthy();
      expect(validateInstrument('NASDAQ:GOOGL')).toBeTruthy();
    });
  });

  describe('validateQuantity', () => {
    it('should accept valid quantity', () => {
      expect(validateQuantity(100, 5)).toBeNull();
      expect(validateQuantity(10, 10)).toBeNull();
      expect(validateQuantity(1000, 2)).toBeNull();
    });

    it('should reject zero or negative quantity', () => {
      expect(validateQuantity(0, 5)).toBeTruthy();
      expect(validateQuantity(-10, 5)).toBeTruthy();
    });

    it('should reject quantity less than num_splits', () => {
      expect(validateQuantity(5, 10)).toBeTruthy();
      expect(validateQuantity(3, 5)).toBeTruthy();
    });
  });

  describe('validateNumSplits', () => {
    it('should accept valid num_splits', () => {
      expect(validateNumSplits(2)).toBeNull();
      expect(validateNumSplits(50)).toBeNull();
      expect(validateNumSplits(100)).toBeNull();
    });

    it('should reject num_splits less than 2', () => {
      expect(validateNumSplits(0)).toBeTruthy();
      expect(validateNumSplits(1)).toBeTruthy();
    });

    it('should reject num_splits greater than 100', () => {
      expect(validateNumSplits(101)).toBeTruthy();
      expect(validateNumSplits(200)).toBeTruthy();
    });
  });

  describe('validateDuration', () => {
    it('should accept valid duration', () => {
      expect(validateDuration(1)).toBeNull();
      expect(validateDuration(60)).toBeNull();
      expect(validateDuration(1440)).toBeNull();
    });

    it('should reject duration less than 1', () => {
      expect(validateDuration(0)).toBeTruthy();
      expect(validateDuration(-10)).toBeTruthy();
    });

    it('should reject duration greater than 1440', () => {
      expect(validateDuration(1441)).toBeTruthy();
      expect(validateDuration(2000)).toBeTruthy();
    });
  });

  describe('validateOrderUniqueKey', () => {
    it('should accept non-empty key', () => {
      expect(validateOrderUniqueKey('order-123')).toBeNull();
      expect(validateOrderUniqueKey('my-unique-key')).toBeNull();
    });

    it('should reject empty key', () => {
      expect(validateOrderUniqueKey('')).toBeTruthy();
      expect(validateOrderUniqueKey('   ')).toBeTruthy();
    });
  });

  describe('validateOrderRequest', () => {
    it('should validate complete valid request', () => {
      const request = {
        order_unique_key: 'test-order-123',
        instrument: 'NSE:RELIANCE',
        side: OrderSide.BUY,
        total_quantity: 100,
        split_config: {
          num_splits: 5,
          duration_minutes: 60,
          randomize: true,
        },
      };

      const result = validateOrderRequest(request);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should return errors for invalid request', () => {
      const request = {
        order_unique_key: '',
        instrument: 'INVALID',
        total_quantity: 0,
        split_config: {
          num_splits: 1,
          duration_minutes: 0,
        },
      };

      const result = validateOrderRequest(request);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should validate all fields', () => {
      const request = {};

      const result = validateOrderRequest(request);
      expect(result.isValid).toBe(false);
      
      const errorFields = result.errors.map(e => e.field);
      expect(errorFields).toContain('order_unique_key');
      expect(errorFields).toContain('instrument');
      expect(errorFields).toContain('side');
      expect(errorFields).toContain('num_splits');
      expect(errorFields).toContain('duration_minutes');
      expect(errorFields).toContain('total_quantity');
    });

    it('should validate quantity against num_splits', () => {
      const request = {
        order_unique_key: 'test',
        instrument: 'NSE:RELIANCE',
        side: OrderSide.BUY,
        total_quantity: 5,
        split_config: {
          num_splits: 10,
          duration_minutes: 60,
        },
      };

      const result = validateOrderRequest(request);
      expect(result.isValid).toBe(false);
      
      const quantityError = result.errors.find(e => e.field === 'total_quantity');
      expect(quantityError).toBeDefined();
      expect(quantityError?.message).toContain('at least 10');
    });
  });
});

