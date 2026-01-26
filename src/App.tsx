import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Container, Typography, Box, Alert } from '@mui/material';
import { AxiosError } from 'axios';
import { OrderForm } from './components/OrderForm/OrderForm';
import { SuccessMessage } from './components/SuccessMessage/SuccessMessage';
import { ErrorDisplay } from './components/ErrorDisplay/ErrorDisplay';
import { ordersApi } from './api/services/orders';
import type { CreateOrderRequest, CreateOrderResponse } from './types/api';
import type { ApiError, TracingHeaders } from './types/errors';
import { extractTracingHeaders } from './api/client';

function App() {
  const [successResponse, setSuccessResponse] = useState<{
    data: CreateOrderResponse;
    tracing: TracingHeaders;
  } | null>(null);
  const [formKey, setFormKey] = useState(0);

  // Mutation for creating orders
  const createOrderMutation = useMutation({
    mutationFn: (request: CreateOrderRequest) => ordersApi.createOrder(request),
    onSuccess: (data: any) => {
      const tracingHeaders = extractTracingHeaders(data);
      setSuccessResponse({
        data,
        tracing: tracingHeaders,
      });
      // Reset form by changing key
      setFormKey(prev => prev + 1);
    },
  });

  const handleSubmit = (order: CreateOrderRequest) => {
    // Clear previous success message
    setSuccessResponse(null);
    // Submit order
    createOrderMutation.mutate(order);
  };

  const handlePlaceAnother = () => {
    setSuccessResponse(null);
    createOrderMutation.reset();
  };

  // Extract error details
  const error = createOrderMutation.error as AxiosError<ApiError> | null;
  const apiError = error?.response?.data;
  const errorTracingHeaders = apiError ? extractTracingHeaders(apiError) : undefined;

  return (
    <Container maxWidth="md" className="py-8">
      <Box className="mb-8 text-center">
        <Typography variant="h3" component="h1" gutterBottom className="text-primary">
          Pulse Trading Platform
        </Typography>
        <Typography variant="subtitle1" className="text-text-secondary">
          Split large orders into smaller slices for better execution
        </Typography>
      </Box>

      {/* Success Message */}
      {successResponse && (
        <SuccessMessage
          response={successResponse.data}
          tracingHeaders={successResponse.tracing}
          onPlaceAnother={handlePlaceAnother}
        />
      )}

      {/* Error Message */}
      {apiError && (
        <ErrorDisplay
          error={apiError}
          tracingHeaders={errorTracingHeaders}
          onClose={() => createOrderMutation.reset()}
        />
      )}

      {/* Info Alert */}
      {!successResponse && (
        <Alert severity="info" className="mb-6 shadow-2">
          <strong>Note:</strong> Currently using mock API for development. Orders will not be executed.
        </Alert>
      )}

      {/* Order Form */}
      {!successResponse && (
        <OrderForm
          key={formKey}
          onSubmit={handleSubmit}
          isLoading={createOrderMutation.isPending}
        />
      )}
    </Container>
  );
}

export default App;
