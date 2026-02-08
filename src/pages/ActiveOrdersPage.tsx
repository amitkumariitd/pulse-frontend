/**
 * Active Orders Page
 * 
 * Displays all active orders with auto-refresh and cancel functionality
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Box, 
  Button, 
  CircularProgress, 
  Alert,
  IconButton,
  Tooltip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { PageContainer } from '../components/layout/PageContainer';
import { ActiveOrdersTable } from '../components/orders/ActiveOrdersTable';
import { ordersApi } from '../api/services/orders';

const AUTO_REFRESH_INTERVAL = 5000; // 5 seconds

export function ActiveOrdersPage() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const queryClient = useQueryClient();

  // Fetch active orders
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['orders', 'active'],
    queryFn: () => ordersApi.listActiveOrders(),
    refetchInterval: autoRefresh ? AUTO_REFRESH_INTERVAL : false,
  });

  // Cancel order mutation
  const cancelMutation = useMutation({
    mutationFn: (orderId: string) => ordersApi.cancelOrder(orderId),
    onSuccess: () => {
      // Refetch orders after cancellation
      queryClient.invalidateQueries({ queryKey: ['orders', 'active'] });
    },
  });

  const handleRefresh = () => {
    refetch();
  };

  const handleCancelOrder = (orderId: string) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      cancelMutation.mutate(orderId);
    }
  };

  const toggleAutoRefresh = () => {
    setAutoRefresh(!autoRefresh);
  };

  return (
    <PageContainer
      title="Active Orders"
      subtitle={`${data?.total || 0} active orders • Auto-refresh: ${autoRefresh ? 'ON' : 'OFF'}`}
      actions={
        <>
          <Button
            variant={autoRefresh ? 'contained' : 'outlined'}
            onClick={toggleAutoRefresh}
            size="small"
          >
            {autoRefresh ? 'Auto-Refresh ON' : 'Auto-Refresh OFF'}
          </Button>
          <Tooltip title="Refresh now">
            <IconButton onClick={handleRefresh} color="primary">
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </>
      }
    >
      {isLoading && (
        <Box className="flex justify-center items-center py-12">
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" className="mb-4">
          Failed to load active orders. Please try again.
        </Alert>
      )}

      {cancelMutation.error && (
        <Alert severity="error" className="mb-4" onClose={() => cancelMutation.reset()}>
          Failed to cancel order: {(cancelMutation.error as Error).message}
        </Alert>
      )}

      {cancelMutation.isSuccess && (
        <Alert severity="success" className="mb-4" onClose={() => cancelMutation.reset()}>
          Order cancelled successfully
        </Alert>
      )}

      {data && data.orders.length === 0 && (
        <Alert severity="info">
          No active orders found. Place a new order to get started.
        </Alert>
      )}

      {data && data.orders.length > 0 && (
        <ActiveOrdersTable
          orders={data.orders}
          onCancelOrder={handleCancelOrder}
          isCancelling={cancelMutation.isPending}
        />
      )}
    </PageContainer>
  );
}

