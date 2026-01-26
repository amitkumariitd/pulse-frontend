/**
 * TrackedOrderFormExample
 * 
 * Complete example showing how to track user interactions in a form component.
 * This demonstrates:
 * - Button click tracking
 * - Form field change tracking
 * - Form submission tracking
 * - Error interaction tracking
 * - Success interaction tracking
 * 
 * All tracking events include distributed tracing context (trace_id, request_id).
 */

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Box, TextField, Button, Alert, AlertTitle } from '@mui/material';
import { AxiosError } from 'axios';
import { ordersApi } from '../../api/services';
import { extractTracingHeaders } from '../../api/client';
import { useTrackedAction } from '../../hooks/useTrackedAction';
import { TrackedButton } from '../TrackedButton/TrackedButton';
import type { CreateOrderRequest } from '../../types/api';
import type { ApiError } from '../../types/errors';
import { OrderSide } from '../../types/enums';

export function TrackedOrderFormExample() {
  const { track, trackFieldChange, trackFormSubmit, trackErrorInteraction } = useTrackedAction();
  
  const [instrument, setInstrument] = useState('');
  const [quantity, setQuantity] = useState('');

  // Track form view on mount
  useState(() => {
    track({
      action: 'form_view',
      component: 'TrackedOrderFormExample',
      form_id: 'order_form',
    });
  });

  // API mutation with tracking
  const mutation = useMutation({
    mutationFn: ordersApi.createOrder,
    onSuccess: (data) => {
      const tracing = extractTracingHeaders(data);
      
      // Track successful submission
      track({
        action: 'form_submit_success',
        component: 'TrackedOrderFormExample',
        form_id: 'order_form',
        order_id: data.order_id,
        // Tracing context is automatically included
      });
      
      console.log('[Order Success]', {
        order_id: data.order_id,
        trace_id: tracing.trace_id,
        span_source: tracing.span_source,
      });
    },
    onError: (error: AxiosError<ApiError>) => {
      const tracing = extractTracingHeaders(error.response?.data);
      const errorCode = error.response?.data?.error?.code;
      
      // Track failed submission
      track({
        action: 'form_submit_error',
        component: 'TrackedOrderFormExample',
        form_id: 'order_form',
        error_code: errorCode,
      });
      
      console.error('[Order Error]', {
        error_code: errorCode,
        trace_id: tracing.trace_id,
        span_source: tracing.span_source,
      });
    },
  });

  // Track field changes
  const handleInstrumentChange = (value: string) => {
    trackFieldChange('order_form', 'instrument', {
      component: 'TrackedOrderFormExample',
      value_length: value.length,
    });
    setInstrument(value);
  };

  const handleQuantityChange = (value: string) => {
    trackFieldChange('order_form', 'quantity', {
      component: 'TrackedOrderFormExample',
      value: value,
    });
    setQuantity(value);
  };

  // Track form submission
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const orderData: CreateOrderRequest = {
      order_unique_key: `ouk_${Date.now()}`,
      instrument,
      side: OrderSide.BUY,
      total_quantity: parseInt(quantity, 10),
      split_config: {
        num_splits: 5,
        duration_minutes: 60,
        randomize: true,
      },
    };

    // Track form submission attempt
    trackFormSubmit('order_form', {
      component: 'TrackedOrderFormExample',
      instrument,
      quantity,
    });

    mutation.mutate(orderData);
  };

  // Track error interactions
  const handleRetry = () => {
    const errorCode = mutation.error?.response?.data?.error?.code || 'UNKNOWN';
    
    trackErrorInteraction(errorCode, 'retry', {
      component: 'TrackedOrderFormExample',
    });
    
    mutation.reset();
  };

  const handleDismissError = () => {
    const errorCode = mutation.error?.response?.data?.error?.code || 'UNKNOWN';
    
    trackErrorInteraction(errorCode, 'dismiss', {
      component: 'TrackedOrderFormExample',
    });
    
    mutation.reset();
  };

  // Track success interactions
  const handlePlaceAnother = () => {
    track({
      action: 'button_click',
      button_id: 'place_another_order',
      component: 'TrackedOrderFormExample',
    });
    
    mutation.reset();
    setInstrument('');
    setQuantity('');
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto', p: 3 }}>
      {/* Success Message */}
      {mutation.isSuccess && mutation.data && (
        <Alert severity="success" sx={{ mb: 2 }}>
          <AlertTitle>Order Placed Successfully!</AlertTitle>
          Order ID: {mutation.data.order_id}
          
          <TrackedButton
            trackingId="place_another_order"
            trackingMetadata={{ previous_order_id: mutation.data.order_id }}
            componentName="TrackedOrderFormExample"
            variant="contained"
            size="small"
            onClick={handlePlaceAnother}
            sx={{ mt: 2 }}
          >
            Place Another Order
          </TrackedButton>
        </Alert>
      )}

      {/* Error Message */}
      {mutation.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <AlertTitle>Error</AlertTitle>
          {mutation.error?.response?.data?.error?.message || 'An error occurred'}
          
          <Box sx={{ mt: 2, display: 'flex', gap: 1 }}>
            <TrackedButton
              trackingId="retry_order"
              componentName="TrackedOrderFormExample"
              variant="outlined"
              size="small"
              onClick={handleRetry}
            >
              Retry
            </TrackedButton>
            <TrackedButton
              trackingId="dismiss_error"
              componentName="TrackedOrderFormExample"
              variant="text"
              size="small"
              onClick={handleDismissError}
            >
              Dismiss
            </TrackedButton>
          </Box>
        </Alert>
      )}

      {/* Order Form */}
      {!mutation.isSuccess && (
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Instrument"
            value={instrument}
            onChange={(e) => handleInstrumentChange(e.target.value)}
            sx={{ mb: 2 }}
            required
          />
          
          <TextField
            fullWidth
            label="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => handleQuantityChange(e.target.value)}
            sx={{ mb: 2 }}
            required
          />
          
          <TrackedButton
            trackingId="submit_order"
            trackingMetadata={{
              instrument,
              quantity,
              has_instrument: !!instrument,
              has_quantity: !!quantity,
            }}
            componentName="TrackedOrderFormExample"
            type="submit"
            variant="contained"
            fullWidth
            disabled={mutation.isPending}
          >
            {mutation.isPending ? 'Placing Order...' : 'Place Order'}
          </TrackedButton>
        </form>
      )}
    </Box>
  );
}

