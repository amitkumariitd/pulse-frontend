/**
 * Mock order data for development
 * Provides realistic sample data for active orders, historical orders, and P&L
 */

import { OrderSide, OrderQueueStatus, OrderSliceStage } from '../../types/enums';
import type { Order, OrderSlice, PnLEntry } from '../../types/api';

/**
 * Generate mock order slices
 */
function generateSlices(
  orderId: string,
  numSlices: number,
  totalQuantity: number,
  startTime: Date,
  durationMinutes: number,
  status: OrderQueueStatus
): OrderSlice[] {
  const slices: OrderSlice[] = [];
  const quantityPerSlice = Math.floor(totalQuantity / numSlices);
  const intervalMinutes = durationMinutes / numSlices;

  for (let i = 0; i < numSlices; i++) {
    const sliceTime = new Date(startTime.getTime() + i * intervalMinutes * 60000);
    const now = new Date();
    
    let stage: OrderSliceStage;
    let executionTime: string | undefined;
    let price: number | undefined;
    
    if (status === OrderQueueStatus.DONE || sliceTime < now) {
      stage = OrderSliceStage.PROCESSED;
      executionTime = sliceTime.toISOString();
      price = 2450 + Math.random() * 50; // Mock price
    } else if (status === OrderQueueStatus.IN_PROGRESS && i === 0) {
      stage = OrderSliceStage.IN_PROGRESS;
    } else {
      stage = OrderSliceStage.SCHEDULED;
    }

    slices.push({
      slice_id: `slice_${orderId}_${i + 1}`,
      slice_number: i + 1,
      quantity: i === numSlices - 1 ? totalQuantity - quantityPerSlice * (numSlices - 1) : quantityPerSlice,
      scheduled_time: sliceTime.toISOString(),
      execution_time: executionTime,
      stage,
      price,
      broker_order_id: executionTime ? `broker_${Date.now()}_${i}` : undefined,
    });
  }

  return slices;
}

/**
 * Mock active orders
 */
export const mockActiveOrders: Order[] = [
  {
    order_id: 'ord_1738000001',
    order_unique_key: 'ouk_reliance_buy_001',
    instrument: 'NSE:RELIANCE',
    side: OrderSide.BUY,
    total_quantity: 100,
    status: OrderQueueStatus.IN_PROGRESS,
    split_config: {
      num_splits: 5,
      duration_minutes: 60,
      randomize: true,
    },
    created_at: new Date(Date.now() - 30 * 60000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 60000).toISOString(),
    slices: generateSlices(
      'ord_1738000001',
      5,
      100,
      new Date(Date.now() - 30 * 60000),
      60,
      OrderQueueStatus.IN_PROGRESS
    ),
  },
  {
    order_id: 'ord_1738000002',
    order_unique_key: 'ouk_tcs_sell_001',
    instrument: 'NSE:TCS',
    side: OrderSide.SELL,
    total_quantity: 50,
    status: OrderQueueStatus.PENDING,
    split_config: {
      num_splits: 3,
      duration_minutes: 30,
      randomize: false,
    },
    created_at: new Date(Date.now() - 5 * 60000).toISOString(),
    slices: generateSlices(
      'ord_1738000002',
      3,
      50,
      new Date(Date.now() + 5 * 60000),
      30,
      OrderQueueStatus.PENDING
    ),
  },
  {
    order_id: 'ord_1738000003',
    order_unique_key: 'ouk_infy_buy_001',
    instrument: 'NSE:INFY',
    side: OrderSide.BUY,
    total_quantity: 200,
    status: OrderQueueStatus.IN_PROGRESS,
    split_config: {
      num_splits: 10,
      duration_minutes: 120,
      randomize: true,
    },
    created_at: new Date(Date.now() - 60 * 60000).toISOString(),
    updated_at: new Date(Date.now() - 10 * 60000).toISOString(),
    slices: generateSlices(
      'ord_1738000003',
      10,
      200,
      new Date(Date.now() - 60 * 60000),
      120,
      OrderQueueStatus.IN_PROGRESS
    ),
  },
];

/**
 * Mock historical orders
 */
export const mockHistoricalOrders: Order[] = [
  {
    order_id: 'ord_1737900001',
    order_unique_key: 'ouk_hdfc_buy_001',
    instrument: 'NSE:HDFCBANK',
    side: OrderSide.BUY,
    total_quantity: 75,
    status: OrderQueueStatus.DONE,
    split_config: {
      num_splits: 5,
      duration_minutes: 60,
      randomize: true,
    },
    created_at: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
    updated_at: new Date(Date.now() - 23 * 60 * 60000).toISOString(),
    slices: generateSlices(
      'ord_1737900001',
      5,
      75,
      new Date(Date.now() - 24 * 60 * 60000),
      60,
      OrderQueueStatus.DONE
    ),
  },
  {
    order_id: 'ord_1737800001',
    order_unique_key: 'ouk_wipro_sell_001',
    instrument: 'NSE:WIPRO',
    side: OrderSide.SELL,
    total_quantity: 150,
    status: OrderQueueStatus.DONE,
    split_config: {
      num_splits: 8,
      duration_minutes: 90,
      randomize: false,
    },
    created_at: new Date(Date.now() - 48 * 60 * 60000).toISOString(),
    updated_at: new Date(Date.now() - 46 * 60 * 60000).toISOString(),
    slices: generateSlices(
      'ord_1737800001',
      8,
      150,
      new Date(Date.now() - 48 * 60 * 60000),
      90,
      OrderQueueStatus.DONE
    ),
  },
];

/**
 * Mock P&L data
 */
export const mockPnLData: PnLEntry[] = [
  {
    order_id: 'ord_1737900001',
    instrument: 'NSE:HDFCBANK',
    side: OrderSide.BUY,
    quantity: 75,
    avg_price: 1650.50,
    current_price: 1675.25,
    realized_pnl: 0,
    unrealized_pnl: 1856.25,
    total_pnl: 1856.25,
    pnl_percentage: 1.50,
  },
  {
    order_id: 'ord_1737800001',
    instrument: 'NSE:WIPRO',
    side: OrderSide.SELL,
    quantity: 150,
    avg_price: 445.75,
    current_price: 438.50,
    realized_pnl: 1087.50,
    unrealized_pnl: 0,
    total_pnl: 1087.50,
    pnl_percentage: 1.63,
  },
  {
    order_id: 'ord_1738000001',
    instrument: 'NSE:RELIANCE',
    side: OrderSide.BUY,
    quantity: 100,
    avg_price: 2475.00,
    current_price: 2465.00,
    realized_pnl: 0,
    unrealized_pnl: -1000.00,
    total_pnl: -1000.00,
    pnl_percentage: -0.40,
  },
];

