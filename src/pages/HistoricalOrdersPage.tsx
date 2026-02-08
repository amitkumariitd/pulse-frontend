/**
 * Historical Orders Page
 * 
 * Displays completed and cancelled orders
 */

import { useQuery } from '@tanstack/react-query';
import { 
  Box, 
  CircularProgress, 
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
} from '@mui/material';
import { PageContainer } from '../components/layout/PageContainer';
import { OrderStatusChip } from '../components/orders/OrderStatusChip';
import { ordersApi } from '../api/services/orders';
import type { Order } from '../types/api';

export function HistoricalOrdersPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['orders', 'historical'],
    queryFn: () => ordersApi.listHistoricalOrders(),
  });

  return (
    <PageContainer
      title="Historical Orders"
      subtitle={`${data?.total || 0} completed orders`}
    >
      {isLoading && (
        <Box className="flex justify-center items-center py-12">
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" className="mb-4">
          Failed to load historical orders. Please try again.
        </Alert>
      )}

      {data && data.orders.length === 0 && (
        <Alert severity="info">
          No historical orders found.
        </Alert>
      )}

      {data && data.orders.length > 0 && (
        <TableContainer component={Paper} className="shadow-2">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order ID</TableCell>
                <TableCell>Instrument</TableCell>
                <TableCell>Side</TableCell>
                <TableCell align="right">Quantity</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created At</TableCell>
                <TableCell>Completed At</TableCell>
                <TableCell align="right">Slices</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.orders.map((order: Order) => (
                <TableRow key={order.order_id}>
                  <TableCell>{order.order_id}</TableCell>
                  <TableCell>{order.instrument}</TableCell>
                  <TableCell>
                    <Chip
                      label={order.side}
                      color={order.side === 'BUY' ? 'success' : 'error'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">{order.total_quantity}</TableCell>
                  <TableCell>
                    <OrderStatusChip status={order.status} />
                  </TableCell>
                  <TableCell>
                    {new Date(order.created_at).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    {order.updated_at
                      ? new Date(order.updated_at).toLocaleString()
                      : '-'}
                  </TableCell>
                  <TableCell align="right">
                    {order.split_config.num_splits}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </PageContainer>
  );
}

