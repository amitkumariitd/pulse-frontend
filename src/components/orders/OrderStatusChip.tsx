/**
 * Order Status Chip Component
 * 
 * Displays order status with appropriate color coding
 */

import { Chip } from '@mui/material';
import type { OrderQueueStatus } from '../../types/enums';

interface OrderStatusChipProps {
  status: OrderQueueStatus;
}

export function OrderStatusChip({ status }: OrderStatusChipProps) {
  const getColor = () => {
    switch (status) {
      case 'PENDING':
        return 'warning';
      case 'IN_PROGRESS':
        return 'info';
      case 'DONE':
        return 'success';
      case 'SKIPPED':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <Chip
      label={status}
      color={getColor()}
      size="small"
      variant="filled"
    />
  );
}

