/**
 * Sub Orders List Component
 * 
 * Displays the list of order slices (sub-orders) for a parent order
 */

import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Chip,
  Box,
} from '@mui/material';
import type { OrderSlice } from '../../types/api';
import type { OrderSliceStage } from '../../types/enums';

interface SubOrdersListProps {
  slices: OrderSlice[];
}

function getStageColor(stage: OrderSliceStage): 'default' | 'warning' | 'info' | 'success' {
  switch (stage) {
    case 'SCHEDULED':
      return 'default';
    case 'IN_PROGRESS':
      return 'info';
    case 'PROCESSED':
      return 'success';
    default:
      return 'default';
  }
}

export function SubOrdersList({ slices }: SubOrdersListProps) {
  if (!slices || slices.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        No slices available
      </Typography>
    );
  }

  return (
    <Box>
      <Typography variant="h6" className="mb-3">
        Order Slices ({slices.length})
      </Typography>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Slice #</TableCell>
              <TableCell align="right">Quantity</TableCell>
              <TableCell>Scheduled Time</TableCell>
              <TableCell>Execution Time</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Price</TableCell>
              <TableCell>Broker Order ID</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {slices.map((slice) => (
              <TableRow key={slice.slice_id}>
                <TableCell>{slice.slice_number}</TableCell>
                <TableCell align="right">{slice.quantity}</TableCell>
                <TableCell>
                  {new Date(slice.scheduled_time).toLocaleString()}
                </TableCell>
                <TableCell>
                  {slice.execution_time
                    ? new Date(slice.execution_time).toLocaleString()
                    : '-'}
                </TableCell>
                <TableCell>
                  <Chip
                    label={slice.stage}
                    color={getStageColor(slice.stage)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  {slice.price ? `₹${slice.price.toFixed(2)}` : '-'}
                </TableCell>
                <TableCell>
                  <Typography variant="caption" className="text-gray-600">
                    {slice.broker_order_id || '-'}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

