# Distributed Tracing in Pulse Frontend

This document explains how the Pulse frontend implements distributed tracing and how it stitches traces from the browser through the API gateway to backend services.

## Overview

The frontend follows the distributed tracing standard defined in `contracts/standards/tracing/README.md`. This enables end-to-end request tracking across:

- **Browser (PULSE-WEB)** → **API Gateway (GAPI)** → **Backend Services (PULSE-API)**

## Tracing Identifiers

### Core IDs

| Identifier | Format | Description | Example |
|------------|--------|-------------|---------|
| `trace_id` | `t{timestamp}{12-hex}` | Global trace identifier | `t1735228800a1b2c3d4e5f6` |
| `request_id` | `r{timestamp}{12-hex}` | Request identifier | `r1735228800f6e5d4c3b2a1` |

### Source Fields

| Field | Format | Description | Example |
|-------|--------|-------------|---------|
| `trace_source` | `SERVICE:METHOD/path` | Origin of the trace | `PULSE-WEB:POST/api/orders` |
| `request_source` | `SERVICE:METHOD/path` | Current service endpoint | `GAPI:POST/api/orders` |
| `span_source` | Chain of sources | Service call path | `PULSE-WEB:POST/api/orders->GAPI:POST/api/orders` |

## Request Flow

### 1. Frontend Initiates Request

When the user submits an order form:

```typescript
// User clicks "Place Order"
const response = await ordersApi.createOrder(orderData);
```

### 2. API Client Adds Tracing Headers

The Axios interceptor automatically adds tracing headers:

```typescript
// Request headers sent to backend
{
  'X-Trace-Id': 't1735228800a1b2c3d4e5f6',
  'X-Trace-Source': 'PULSE-WEB:POST/api/orders',
  'X-Request-Id': 'r1735228800f6e5d4c3b2a1',
  'X-Request-Source': 'PULSE-WEB:POST/api/orders',
  'X-Span-Source': 'PULSE-WEB:POST/api/orders'
}
```

### 3. API Gateway (GAPI) Receives Request

GAPI middleware:
- Extracts tracing headers from the request
- Generates new `request_id` for its internal processing
- Builds `span_source` by appending to parent's span

```python
# GAPI context
{
  'trace_id': 't1735228800a1b2c3d4e5f6',  # Same as frontend
  'trace_source': 'PULSE-WEB:POST/api/orders',  # Same as frontend
  'request_id': 'r1735228801a2b3c4d5e6f7',  # New ID
  'request_source': 'GAPI:POST/api/orders',  # GAPI's endpoint
  'span_source': 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders'
}
```

### 4. GAPI Calls Backend Service (PULSE-API)

GAPI propagates tracing headers to PULSE-API:

```python
# Headers sent by GAPI to PULSE-API
{
  'X-Trace-Id': 't1735228800a1b2c3d4e5f6',
  'X-Trace-Source': 'PULSE-WEB:POST/api/orders',
  'X-Request-Id': 'r1735228802b3c4d5e6f7a8',  # New ID
  'X-Request-Source': 'GAPI:POST/api/orders',
  'X-Span-Source': 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders'
}
```

### 5. PULSE-API Processes Request

PULSE-API middleware builds its context:

```python
# PULSE-API context
{
  'trace_id': 't1735228800a1b2c3d4e5f6',  # Same trace
  'trace_source': 'PULSE-WEB:POST/api/orders',  # Original source
  'request_id': 'r1735228802b3c4d5e6f7a8',
  'request_source': 'PULSE:POST/internal/orders',
  'span_source': 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders'
}
```

### 6. Response Returns to Frontend

Each service returns tracing headers in the response:

```typescript
// Response headers received by frontend
{
  'x-trace-id': 't1735228800a1b2c3d4e5f6',
  'x-trace-source': 'PULSE-WEB:POST/api/orders',
  'x-request-id': 'r1735228801a2b3c4d5e6f7',
  'x-request-source': 'GAPI:POST/api/orders',
  'x-span-source': 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders'
}
```

## Implementation Details

### Automatic Header Injection

The API client (`src/api/client.ts`) automatically:
- Generates `trace_id` if not present (start of new trace)
- Generates `request_id` for each request
- Sets `trace_source` and `request_source` based on the endpoint
- Builds `span_source` by appending to parent's span

### Tracing Utilities

Located in `src/utils/tracing.ts`:

```typescript
// Generate IDs
generateTraceId()  // Returns: t1735228800a1b2c3d4e5f6
generateRequestId()  // Returns: r1735228800f6e5d4c3b2a1

// Generate source strings
generateSource('PULSE-WEB', 'POST', '/api/orders')
// Returns: PULSE-WEB:POST/api/orders

// Build span chain
buildSpanSource('PULSE-WEB:POST/api/orders', 'GAPI:POST/api/orders')
// Returns: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders
```

### Tracing Context Manager

Located in `src/utils/tracingContext.ts`:

```typescript
import { tracingContext } from '@/utils/tracingContext';

// Initialize context
tracingContext.initializeContext('POST', '/api/orders');

// Get current trace ID
const traceId = tracingContext.getTraceId();

// Export as headers
const headers = tracingContext.toHeaders();
```

## Logging

All API requests and responses are logged with full tracing context in development mode:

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

[API Response] {
  status: 202,
  url: '/api/orders',
  trace_id: 't1735228800a1b2c3d4e5f6',
  trace_source: 'PULSE-WEB:POST/api/orders',
  request_id: 'r1735228801a2b3c4d5e6f7',
  request_source: 'GAPI:POST/api/orders',
  span_source: 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders'
}
```

## Error Tracking

Errors include full tracing context for debugging:

```javascript
[API Error] {
  status: 400,
  code: 'INVALID_INSTRUMENT',
  message: 'Invalid instrument format',
  trace_id: 't1735228800a1b2c3d4e5f6',
  trace_source: 'PULSE-WEB:POST/api/orders',
  request_id: 'r1735228801a2b3c4d5e6f7',
  request_source: 'GAPI:POST/api/orders',
  span_source: 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders'
}
```

## Benefits

1. **End-to-End Visibility**: Track a request from browser to database
2. **Service Chain**: See exactly which services were involved
3. **Debugging**: Use trace_id to find all logs related to a request
4. **Performance**: Identify slow services in the chain
5. **Error Correlation**: Link frontend errors to backend logs

## Compliance

This implementation fully complies with:
- `contracts/standards/tracing/README.md` - Distributed tracing standard
- `contracts/standards/context/README.md` - Request context propagation
- `contracts/service-groups/pulse-frontend/services/pulse-web/contract.md` - Frontend contract

