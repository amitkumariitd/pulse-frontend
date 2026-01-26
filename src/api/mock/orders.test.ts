import { describe, it, expect } from 'vitest';
import { mockCreateOrder, mockCreateOrderWithError } from './orders';
import { OrderSide } from '../../types/enums';

describe('Mock Orders API', () => {
  describe('mockCreateOrder', () => {
    it('should return order response with generated order_id', async () => {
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

      const response = await mockCreateOrder(request);

      expect(response.order_id).toBeDefined();
      expect(response.order_id).toMatch(/^ord_/);
      expect(response.order_unique_key).toBe(request.order_unique_key);
    });

    it('should generate unique order IDs', async () => {
      const request = {
        order_unique_key: 'test-order-123',
        instrument: 'NSE:RELIANCE',
        side: OrderSide.BUY,
        total_quantity: 100,
        split_config: {
          num_splits: 5,
          duration_minutes: 60,
        },
      };

      const response1 = await mockCreateOrder(request);
      const response2 = await mockCreateOrder(request);

      expect(response1.order_id).not.toBe(response2.order_id);
    });

    it('should echo order_unique_key from request', async () => {
      const request = {
        order_unique_key: 'my-unique-key-456',
        instrument: 'BSE:INFY',
        side: OrderSide.SELL,
        total_quantity: 50,
        split_config: {
          num_splits: 10,
          duration_minutes: 120,
          randomize: false,
        },
      };

      const response = await mockCreateOrder(request);

      expect(response.order_unique_key).toBe('my-unique-key-456');
    });
  });

  describe('mockCreateOrderWithError', () => {
    it('should throw error with correct structure', async () => {
      try {
        await mockCreateOrderWithError('INVALID_REQUEST');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.response).toBeDefined();
        expect(error.response.status).toBe(400);
        expect(error.response.data.error).toBeDefined();
        expect(error.response.data.error.code).toBe('INVALID_REQUEST');
        expect(error.response.data.error.message).toBeDefined();
        expect(error.response.data.error.details).toBeDefined();
      }
    });

    it('should include tracing headers in error response', async () => {
      try {
        await mockCreateOrderWithError('INVALID_INSTRUMENT');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.response.headers['x-trace-id']).toBeDefined();
        expect(error.response.headers['x-request-id']).toBeDefined();
        expect(error.response.headers['x-trace-id']).toMatch(/^t\d{10}/);
        expect(error.response.headers['x-request-id']).toMatch(/^r\d{10}/);
      }
    });

    it('should return 500 status for INTERNAL_ERROR', async () => {
      try {
        await mockCreateOrderWithError('INTERNAL_ERROR');
        expect.fail('Should have thrown an error');
      } catch (error: any) {
        expect(error.response.status).toBe(500);
      }
    });

    it('should return 400 status for validation errors', async () => {
      const validationErrors = [
        'INVALID_REQUEST',
        'INVALID_INSTRUMENT',
        'INVALID_QUANTITY',
        'INVALID_SPLIT_CONFIG',
      ];

      for (const errorCode of validationErrors) {
        try {
          await mockCreateOrderWithError(errorCode);
          expect.fail('Should have thrown an error');
        } catch (error: any) {
          expect(error.response.status).toBe(400);
        }
      }
    });
  });
});

