# Frontend Tracing and Analytics - Complete Guide

Comprehensive guide to distributed tracing and analytics in the Pulse frontend.

---

## Overview

The frontend implements **three integrated systems**:

1. **Distributed Tracing** - Track requests across services
2. **Analytics Tracking** - Track user behavior
3. **User Action Context** - Pass UI context to backend

All three work together to provide complete visibility.

---

## 1. Distributed Tracing

### **Purpose**

Follow a single request from frontend → API Gateway → Backend → Database.

### **Standard**

Implements: `contracts/standards/tracing/README.md`

### **Key Identifiers**

| Identifier      | Format                | Description                    |
|-----------------|-----------------------|--------------------------------|
| trace_id        | t{timestamp}{12-hex}  | Global trace identifier        |
| trace_source    | SERVICE:METHOD/path   | Origin of the trace            |
| request_id      | r{timestamp}{12-hex}  | Request identifier             |
| request_source  | SERVICE:METHOD/path   | Origin of the request          |
| span_source     | SERVICE->SERVICE->... | Service call path (logging)    |

### **Example Flow**

```
Frontend (PULSE-WEB):
  trace_id: t1735228800a1b2c3d4e5f6
  trace_source: PULSE-WEB:POST/api/orders
  request_id: r1735228800f6e5d4c3b2a1
  request_source: PULSE-WEB:POST/api/orders
  span_source: PULSE-WEB:POST/api/orders

API Gateway (GAPI):
  trace_id: t1735228800a1b2c3d4e5f6  (same)
  trace_source: PULSE-WEB:POST/api/orders  (same)
  request_id: r1735228801a2b3c4d5e6f7  (new)
  request_source: GAPI:POST/api/orders
  span_source: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders

Backend (PULSE):
  trace_id: t1735228800a1b2c3d4e5f6  (same)
  trace_source: PULSE-WEB:POST/api/orders  (same)
  request_id: r1735228802b3c4d5e6f7a8  (new)
  request_source: PULSE:POST/internal/orders
  span_source: PULSE-WEB:POST/api/orders->GAPI:POST/api/orders->PULSE:POST/internal/orders
```

### **Implementation**

```typescript
import { tracingContext } from '@/utils/tracingContext';

// Initialize on app start
tracingContext.initializeContext('GET', '/');

// Automatically included in all API calls
await ordersApi.createOrder(data);

// Headers sent:
// X-Trace-Id: t1735228800a1b2c3d4e5f6
// X-Request-Id: r1735228800f6e5d4c3b2a1
// X-Trace-Source: PULSE-WEB:POST/api/orders
// X-Request-Source: PULSE-WEB:POST/api/orders
// X-Span-Source: PULSE-WEB:POST/api/orders
```

### **Files**

- `src/types/contracts/tracing.ts` - Type definitions
- `src/utils/tracingContext.ts` - Context manager
- `src/utils/tracing.ts` - ID generation utilities
- `src/api/client.ts` - Axios interceptor (adds headers)

---

## 2. Analytics Tracking

### **Purpose**

Track user behavior and correlate with API calls using trace_id.

### **Implementation**

```typescript
import { analytics } from '@/services/analytics';

// Track event
analytics.track('order_placed', {
  order_id: '123',
  instrument: 'NSE:RELIANCE',
});

// Automatically includes:
// - trace_id: t1735228800a1b2c3d4e5f6
// - request_id: r1735228800f6e5d4c3b2a1
// - session_id: session_1735228800_abc
// - timestamp: 2024-01-26T10:30:00.000Z
```

### **Current Service**

**Development:** `ConsoleAnalyticsService` - Logs to browser console  
**Production:** `ConsoleAnalyticsService` - Ready to swap

### **Available Services**

- `ConsoleAnalyticsService` - Console logging (current)
- `GoogleAnalyticsService` - Google Analytics 4
- `PostHogService` - PostHog (open source)
- `BackendAnalyticsService` - Your own backend

### **Switching Services**

Edit `src/services/analytics/index.ts`:

```typescript
// From:
return new ConsoleAnalyticsService();

// To:
return new GoogleAnalyticsService(import.meta.env.VITE_GA_TRACKING_ID);
```

### **Files**

- `src/types/contracts/analytics.ts` - Type definitions
- `src/services/analytics/` - Service implementations
- `src/hooks/useTrackedAction.ts` - Tracking hook

---

## 3. User Action Context

### **Purpose**

Tell backend which UI action triggered the API request.

### **Implementation**

```typescript
import { useActionContext } from '@/hooks/useActionContext';

const actionContext = useActionContext('OrderForm');

await ordersApi.createOrder(data, {
  userActionContext: actionContext.create('place_order', {
    instrument: 'NSE:RELIANCE',
  }),
});

// Headers sent:
// X-User-Action: place_order
// X-User-Component: OrderForm
// X-User-Page: /trading/orders
// X-User-Metadata: {"instrument":"NSE:RELIANCE"}
```

### **Backend Benefits**

1. **Better Logging** - Know which button was clicked
2. **Action-Specific Logic** - Different rate limits per action
3. **Security** - Detect suspicious patterns
4. **Analytics** - Track which UI actions cause errors
5. **Audit Trail** - Store in database

### **Files**

- `src/types/contracts/user-actions.ts` - Type definitions
- `src/hooks/useActionContext.ts` - Action context hook
- `src/api/client.ts` - Axios interceptor (adds headers)

---

## Integration: How They Work Together

### **User clicks "Place Order"**

```
1. User Action Context:
   X-User-Action: place_order
   X-User-Component: OrderForm
   X-User-Page: /trading/orders

2. Distributed Tracing:
   X-Trace-Id: t1735228800a1b2c3d4e5f6
   X-Request-Id: r1735228800f6e5d4c3b2a1
   X-Trace-Source: PULSE-WEB:POST/api/orders

3. Analytics Event:
   event: button_click
   button_id: place_order
   trace_id: t1735228800a1b2c3d4e5f6  (links to API call)
   session_id: session_1735228800_abc
```

### **Result: Complete Visibility**

Backend knows:
- **What**: place_order (user action)
- **Where**: OrderForm on /trading/orders (UI location)
- **When**: t1735228800... (trace_id timestamp)
- **Who**: user_123 (if identified)
- **Context**: instrument=NSE:RELIANCE (metadata)

Can correlate:
- User action (analytics)
- API call (tracing)
- Backend logs (tracing)
- Database record (tracing)

---

## Contracts

All types are in `src/types/contracts/`:

```typescript
import type {
  // Tracing
  TracingContext,
  TracingHeaders,
  
  // Analytics
  IAnalyticsService,
  AnalyticsEvent,
  UserProperties,
  
  // User Actions
  UserActionContext,
  TrackingMetadata,
} from '@/types/contracts';
```

---

## Documentation

### **Standards**
- `contracts/standards/tracing/README.md` - Distributed tracing standard

### **Implementation**
- `src/types/contracts/README.md` - Contracts guide
- `src/services/analytics/README.md` - Analytics guide
- `docs/USER_INTERACTION_TRACKING.md` - User tracking guide
- `docs/CONTRACTS_MIGRATION.md` - Migration guide

---

## Summary

✅ **Distributed Tracing** - Track requests across services  
✅ **Analytics** - Track user behavior with trace_id correlation  
✅ **User Actions** - Pass UI context to backend  
✅ **Integrated** - All three work together seamlessly  
✅ **Standards-Based** - Implements `contracts/standards/tracing/README.md`  
✅ **Pluggable** - Easy to swap analytics providers

