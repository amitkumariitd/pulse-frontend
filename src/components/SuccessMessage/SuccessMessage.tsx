import { Alert, AlertTitle, Box, Button, Typography } from '@mui/material';
import type { CreateOrderResponse } from '../../types/api';
import type { TracingHeaders } from '../../types/errors';

export interface SuccessMessageProps {
  response: CreateOrderResponse;
  tracingHeaders?: TracingHeaders;
  onPlaceAnother?: () => void;
}

export function SuccessMessage({ response, tracingHeaders, onPlaceAnother }: SuccessMessageProps) {
  return (
    <Alert severity="success" sx={{ mb: 2 }}>
      <AlertTitle>Order Placed Successfully!</AlertTitle>
      
      <Typography variant="body1" gutterBottom>
        Your order has been accepted and will be processed.
      </Typography>

      <Box sx={{ mt: 2, p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
        <Typography variant="body2" gutterBottom>
          <strong>Order ID:</strong> {response.order_id}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Order Unique Key:</strong> {response.order_unique_key}
        </Typography>
        
        {tracingHeaders && (tracingHeaders.request_id || tracingHeaders.trace_id) && (
          <>
            {tracingHeaders.request_id && (
              <Typography variant="caption" display="block" color="text.secondary">
                <strong>Request ID:</strong> {tracingHeaders.request_id}
              </Typography>
            )}
            {tracingHeaders.trace_id && (
              <Typography variant="caption" display="block" color="text.secondary">
                <strong>Trace ID:</strong> {tracingHeaders.trace_id}
              </Typography>
            )}
          </>
        )}
      </Box>

      {onPlaceAnother && (
        <Button 
          variant="contained" 
          onClick={onPlaceAnother}
          sx={{ mt: 2 }}
        >
          Place Another Order
        </Button>
      )}
    </Alert>
  );
}

