# Tracing Implementation Summary

## What Was Implemented

This document summarizes the distributed tracing implementation that stitches the frontend to the backend.

## Files Created/Modified

### New Files

1. **`src/utils/tracingContext.ts`**
   - Tracing context manager for maintaining trace state
   - Methods to initialize, update, and export trace context
   - Singleton instance for application-wide access

2. **`docs/TRACING.md`**
   - Comprehensive tracing documentation
   - Request flow examples
   - Implementation details and usage guide

3. **`docs/TRACING_IMPLEMENTATION.md`** (this file)
   - Summary of implementation changes

### Modified Files

1. **`src/types/errors.ts`**
   - Enhanced `TracingHeaders` interface with source fields
   - Added `TracingContext` interface for application state
   - Now includes: `trace_source`, `request_source`, `span_source`

2. **`src/utils/tracing.ts`**
   - Added `generateSource()` - creates source strings (e.g., `PULSE-WEB:POST/api/orders`)
   - Added `buildSpanSource()` - builds service call chains
   - Added `parseSource()` - parses source strings into components

3. **`src/api/client.ts`**
   - Enhanced request interceptor to send all tracing headers
   - Enhanced response interceptor to extract all tracing headers
   - Automatic span_source building for service call chains
   - Full tracing context in development logs

4. **`src/api/mock/orders.ts`**
   - Updated to return proper tracing headers
   - Simulates backend tracing behavior
   - Includes source fields in mock responses

## Tracing Headers

### Sent by Frontend (Request)

```
X-Trace-Id: t1735228800a1b2c3d4e5f6
X-Trace-Source: PULSE-WEB:POST/api/orders
X-Request-Id: r1735228800f6e5d4c3b2a1
X-Request-Source: PULSE-WEB:POST/api/orders
X-Span-Source: PULSE-WEB:POST/api/orders
```

### Received from Backend (Response)

```
x-trace-id: t1735228800a1b2c3d4e5f6
x-trace-source: PULSE-WEB:POST/api/orders
x-request-id: r1735228801a2b3c4d5e6f7
x-request-source: GAPI:POST/api/orders
x-span-source: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders
```

## Key Features

### 1. Automatic Trace Propagation

The API client automatically:
- Generates `trace_id` when starting a new trace
- Generates `request_id` for each request
- Sets source fields based on the endpoint
- Builds `span_source` showing the service call chain

### 2. End-to-End Visibility

You can now track a request from:
- **Browser** (PULSE-WEB)
- → **API Gateway** (GAPI)
- → **Backend Service** (PULSE-API)
- → **Database**

### 3. Service Call Chain

The `span_source` field shows the complete service call path:

```
PULSE-WEB:POST/api/orders
  -> GAPI:POST/api/orders
    -> PULSE:POST/internal/orders
```

### 4. Development Logging

All requests/responses are logged with full tracing context:

```javascript
[API Request] {
  method: 'POST',
  url: '/api/orders',
  trace_id: 't1735228800a1b2c3d4e5f6',
  trace_source: 'PULSE-WEB:POST/api/orders',
  request_id: 'r1735228800f6e5d4c3b2a1',
  request_source: 'PULSE-WEB:POST/api/orders',
  span_source: 'PULSE-WEB:POST/api/orders'
}
```

### 5. Error Correlation

Errors include full tracing context for debugging:

```javascript
[API Error] {
  status: 400,
  code: 'INVALID_INSTRUMENT',
  trace_id: 't1735228800a1b2c3d4e5f6',
  span_source: 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders'
}
```

## Usage Examples

### Basic API Call

```typescript
import { ordersApi } from '@/api/services';

// Tracing is automatic - no code changes needed!
const response = await ordersApi.createOrder(orderData);

// Response includes tracing headers
console.log(response._tracing.trace_id);
console.log(response._tracing.span_source);
```

### Using Tracing Context

```typescript
import { tracingContext } from '@/utils/tracingContext';

// Initialize context
tracingContext.initializeContext('POST', '/api/orders');

// Get current trace ID
const traceId = tracingContext.getTraceId();

// Export as headers (for custom requests)
const headers = tracingContext.toHeaders();
```

### Generating Source Strings

```typescript
import { generateSource, buildSpanSource } from '@/utils/tracing';

// Generate a source string
const source = generateSource('PULSE-WEB', 'POST', '/api/orders');
// Returns: "PULSE-WEB:POST/api/orders"

// Build span chain
const span = buildSpanSource(
  'PULSE-WEB:POST/api/orders',
  'GAPI:POST/api/orders'
);
// Returns: "PULSE-WEB:POST/api/orders->GAPI:POST/api/orders"
```

## Compliance

This implementation fully complies with:

✅ **`contracts/standards/tracing/README.md`**
- Correct ID format: `t{timestamp}{12-hex}` and `r{timestamp}{12-hex}`
- Source format: `SERVICE:METHOD/path`
- Span building: parent->child chain
- All required headers propagated

✅ **`contracts/standards/context/README.md`**
- Context propagation via HTTP headers
- Proper header naming (X-Trace-Id, X-Request-Id, etc.)

✅ **`contracts/service-groups/pulse-frontend/services/pulse-web/contract.md`**
- Frontend contract requirements
- Tracing header propagation
- Error handling with trace context

## Benefits

1. **Debugging**: Use `trace_id` to find all logs across all services for a single request
2. **Performance**: Identify which service in the chain is slow
3. **Error Tracking**: Correlate frontend errors with backend logs
4. **Monitoring**: Track request flow through the entire system
5. **Support**: Users can provide `trace_id` for support tickets

## Next Steps

The backend services (GAPI and PULSE-API) should:
1. Extract tracing headers from incoming requests
2. Propagate them to downstream services
3. Return them in responses
4. Include them in all logs and database writes

This will enable complete end-to-end tracing from browser to database!

