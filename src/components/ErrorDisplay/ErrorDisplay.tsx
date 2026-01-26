import { Alert, AlertTitle, Box, Button, Typography } from '@mui/material';
import type { ApiError, TracingHeaders } from '../../types/errors';
import { getErrorMessage } from '../../types/errors';

export interface ErrorDisplayProps {
  error: ApiError;
  tracingHeaders?: TracingHeaders;
  onClose?: () => void;
}

export function ErrorDisplay({ error, tracingHeaders, onClose }: ErrorDisplayProps) {
  const userMessage = getErrorMessage(error.error.code);

  const copyTracingInfo = () => {
    const text = `Error Code: ${error.error.code}\nRequest ID: ${tracingHeaders?.request_id || 'N/A'}\nTrace ID: ${tracingHeaders?.trace_id || 'N/A'}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <Alert 
      severity="error" 
      onClose={onClose}
      sx={{ mb: 2 }}
    >
      <AlertTitle>Error</AlertTitle>
      <Typography variant="body1" gutterBottom>
        {userMessage}
      </Typography>
      
      {tracingHeaders && (tracingHeaders.request_id || tracingHeaders.trace_id) && (
        <Box sx={{ mt: 2, p: 1, bgcolor: 'rgba(0,0,0,0.05)', borderRadius: 1 }}>
          <Typography variant="caption" display="block" color="text.secondary">
            <strong>Error Code:</strong> {error.error.code}
          </Typography>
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
          <Button 
            size="small" 
            onClick={copyTracingInfo}
            sx={{ mt: 1 }}
          >
            Copy Tracing Info
          </Button>
        </Box>
      )}
    </Alert>
  );
}

