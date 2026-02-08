/**
 * Active Orders Table Component
 * 
 * Displays active orders with expandable rows for sub-orders
 */

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
  Box,
  Chip,
  Button,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import type { Order } from '../../types/api';
import { OrderStatusChip } from './OrderStatusChip';
import { SubOrdersList } from './SubOrdersList';

interface ActiveOrdersTableProps {
  orders: Order[];
  onCancelOrder: (orderId: string) => void;
  isCancelling: boolean;
}

interface OrderRowProps {
  order: Order;
  onCancelOrder: (orderId: string) => void;
  isCancelling: boolean;
}

function OrderRow({ order, onCancelOrder, isCancelling }: OrderRowProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton
            aria-label="expand row"
            size="small"
            onClick={() => setOpen(!open)}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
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
        <TableCell>{new Date(order.created_at).toLocaleString()}</TableCell>
        <TableCell>
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={() => onCancelOrder(order.order_id)}
            disabled={isCancelling || order.status === 'DONE'}
          >
            Cancel
          </Button>
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={8}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box className="py-4">
              <SubOrdersList slices={order.slices || []} />
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

export function ActiveOrdersTable({ orders, onCancelOrder, isCancelling }: ActiveOrdersTableProps) {
  return (
    <TableContainer component={Paper} className="shadow-2">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell />
            <TableCell>Order ID</TableCell>
            <TableCell>Instrument</TableCell>
            <TableCell>Side</TableCell>
            <TableCell align="right">Quantity</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Created At</TableCell>
            <TableCell>Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {orders.map((order) => (
            <OrderRow
              key={order.order_id}
              order={order}
              onCancelOrder={onCancelOrder}
              isCancelling={isCancelling}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

