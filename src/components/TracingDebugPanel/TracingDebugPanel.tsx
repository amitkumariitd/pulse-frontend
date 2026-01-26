/**
 * TracingDebugPanel Component
 * 
 * Displays detailed tracing information for developers.
 * Only renders in development mode.
 * 
 * Shows:
 * - Trace ID and Request ID
 * - Source fields (trace_source, request_source)
 * - Service call chain (span_source)
 * 
 * Usage:
 * ```tsx
 * <TracingDebugPanel tracing={tracingHeaders} />
 * ```
 */

import { Box, Typography, Chip, Paper, Divider } from '@mui/material';
import type { TracingHeaders } from '../../types/errors';
import { parseSource } from '../../utils/tracing';

export interface TracingDebugPanelProps {
  tracing: TracingHeaders;
}

export function TracingDebugPanel({ tracing }: TracingDebugPanelProps) {
  // Only render in development mode
  if (!import.meta.env.DEV) {
    return null;
  }

  // Parse span chain
  const spanChain = tracing.span_source?.split('->') || [];

  // Parse sources for display
  const traceSource = tracing.trace_source ? parseSource(tracing.trace_source) : null;
  const requestSource = tracing.request_source ? parseSource(tracing.request_source) : null;

  return (
    <Paper
      elevation={2}
      sx={{
        p: 2,
        mt: 2,
        bgcolor: '#f5f5f5',
        border: '1px solid #e0e0e0',
      }}
    >
      <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
        🔍 Tracing Debug Info (Development Mode)
      </Typography>

      <Divider sx={{ my: 1 }} />

      {/* Trace and Request IDs */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="caption" display="block" fontFamily="monospace">
          <strong>Trace ID:</strong> {tracing.trace_id || 'N/A'}
        </Typography>
        <Typography variant="caption" display="block" fontFamily="monospace">
          <strong>Request ID:</strong> {tracing.request_id || 'N/A'}
        </Typography>
      </Box>

      {/* Source Information */}
      {(traceSource || requestSource) && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="caption" display="block" gutterBottom sx={{ fontWeight: 'bold' }}>
            Source Information:
          </Typography>
          
          {traceSource && (
            <Typography variant="caption" display="block" fontFamily="monospace">
              <strong>Trace Origin:</strong> {traceSource.service}:{traceSource.method}{traceSource.path}
            </Typography>
          )}
          
          {requestSource && (
            <Typography variant="caption" display="block" fontFamily="monospace">
              <strong>Request Source:</strong> {requestSource.service}:{requestSource.method}{requestSource.path}
            </Typography>
          )}
        </Box>
      )}

      {/* Service Call Chain */}
      {spanChain.length > 0 && (
        <Box>
          <Typography variant="caption" display="block" gutterBottom sx={{ fontWeight: 'bold' }}>
            Service Call Chain:
          </Typography>
          
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', alignItems: 'center' }}>
            {spanChain.map((source, index) => {
              const parsed = parseSource(source);
              const isOrigin = index === 0;
              const isCurrent = index === spanChain.length - 1;
              
              return (
                <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <Chip
                    label={parsed ? `${parsed.service}:${parsed.method}${parsed.path}` : source}
                    size="small"
                    color={isOrigin ? 'primary' : isCurrent ? 'success' : 'default'}
                    sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                  />
                  {index < spanChain.length - 1 && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      →
                    </Typography>
                  )}
                </Box>
              );
            })}
          </Box>

          <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
            <strong>Legend:</strong>{' '}
            <Chip label="Origin" size="small" color="primary" sx={{ height: 16, fontSize: '0.65rem' }} />{' '}
            <Chip label="Intermediate" size="small" color="default" sx={{ height: 16, fontSize: '0.65rem' }} />{' '}
            <Chip label="Current" size="small" color="success" sx={{ height: 16, fontSize: '0.65rem' }} />
          </Typography>
        </Box>
      )}

      {/* Raw Data (Collapsible) */}
      <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid #e0e0e0' }}>
        <Typography variant="caption" display="block" sx={{ fontWeight: 'bold', mb: 0.5 }}>
          Raw Tracing Headers:
        </Typography>
        <Box
          component="pre"
          sx={{
            fontSize: '0.7rem',
            fontFamily: 'monospace',
            bgcolor: '#fff',
            p: 1,
            borderRadius: 1,
            overflow: 'auto',
            maxHeight: 150,
          }}
        >
          {JSON.stringify(tracing, null, 2)}
        </Box>
      </Box>
    </Paper>
  );
}

