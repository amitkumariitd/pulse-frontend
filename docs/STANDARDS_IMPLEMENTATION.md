# Standards Implementation - Frontend

Complete guide to how the frontend implements official standards from `contracts/standards/`.

---

## Overview

The frontend implements **three core standards**:

1. **Distributed Tracing** (`contracts/standards/tracing/`)
2. **Analytics Tracking** (`contracts/standards/analytics/`)
3. **User Action Context** (`contracts/standards/user-actions/`)

All three work together to provide complete observability.

---

## Structure

### **Official Standards** (Root `contracts/` directory)

```
contracts/standards/
├── tracing/README.md          # Distributed tracing standard
├── analytics/README.md        # Analytics tracking standard
└── user-actions/README.md     # User action context standard
```

### **TypeScript Implementation** (`src/types/contracts/`)

```
src/types/contracts/
├── index.ts               # Central export
├── tracing.ts             # Implements: contracts/standards/tracing/README.md
├── analytics.ts           # Implements: contracts/standards/analytics/README.md
└── user-actions.ts        # Implements: contracts/standards/user-actions/README.md
```

### **Frontend Implementation** (`src/`)

```
src/
├── utils/
│   ├── tracingContext.ts          # Tracing context manager
│   └── tracing.ts                 # ID generation utilities
│
├── services/
│   └── analytics/
│       ├── ConsoleAnalyticsService.ts
│       ├── GoogleAnalyticsService.ts
│       ├── PostHogService.ts
│       └── BackendAnalyticsService.ts
│
├── hooks/
│   ├── useTrackedAction.ts       # Analytics tracking hook
│   └── useActionContext.ts       # User action context hook
│
└── api/
    └── client.ts                  # Axios interceptor (adds headers)
```

---

## Implementation Flow

### **Standard → TypeScript → Implementation → Usage**

```
1. Official Standard
   contracts/standards/tracing/README.md
   ↓
2. TypeScript Types
   src/types/contracts/tracing.ts
   ↓
3. Implementation
   src/utils/tracingContext.ts
   ↓
4. Usage
   src/api/client.ts (axios interceptor)
```

---

## Standards Summary

### **1. Distributed Tracing**

**Standard:** `contracts/standards/tracing/README.md`  
**TypeScript:** `src/types/contracts/tracing.ts`  
**Implementation:** `src/utils/tracingContext.ts`

**Purpose:** Track requests across services (Frontend → API Gateway → Backend → Database)

**Headers:**
- `X-Trace-Id` - Global trace identifier
- `X-Request-Id` - Request identifier
- `X-Trace-Source` - Origin of the trace
- `X-Request-Source` - Origin of the request
- `X-Span-Source` - Service call path

**Usage:**
```typescript
import { tracingContext } from '@/utils/tracingContext';

// Initialize on app start
tracingContext.initializeContext('GET', '/');

// Automatically included in all API calls
await ordersApi.createOrder(data);
```

---

### **2. Analytics Tracking**

**Standard:** `contracts/standards/analytics/README.md`  
**TypeScript:** `src/types/contracts/analytics.ts`  
**Implementation:** `src/services/analytics/`

**Purpose:** Track user behavior and correlate with API calls via `trace_id`

**Interface:**
```typescript
interface IAnalyticsService {
  init(): void;
  track(event: string, properties?: Record<string, any>): void;
  identify(userId: string, properties?: UserProperties): void;
  page(page: string, properties?: Record<string, any>): void;
  reset(): void;
}
```

**Usage:**
```typescript
import { analytics } from '@/services/analytics';

analytics.track('order_placed', {
  order_id: '123',
  instrument: 'NSE:RELIANCE',
});
// Automatically includes: trace_id, request_id, session_id
```

---

### **3. User Action Context**

**Standard:** `contracts/standards/user-actions/README.md`  
**TypeScript:** `src/types/contracts/user-actions.ts`  
**Implementation:** `src/hooks/useActionContext.ts`

**Purpose:** Tell backend which UI action triggered the API request

**Headers:**
- `X-User-Action` - Action identifier (e.g., 'place_order')
- `X-User-Component` - Component name (e.g., 'OrderForm')
- `X-User-Page` - Current page/route (e.g., '/trading/orders')
- `X-User-Metadata` - Additional metadata (JSON)

**Usage:**
```typescript
import { useActionContext } from '@/hooks/useActionContext';

const actionContext = useActionContext('OrderForm');

await ordersApi.createOrder(data, {
  userActionContext: actionContext.create('place_order', {
    instrument: 'NSE:RELIANCE',
  }),
});
```

---

## Integration Example

When a user clicks "Place Order":

```
1. User Action Context
   X-User-Action: place_order
   X-User-Component: OrderForm
   X-User-Page: /trading/orders

2. Distributed Tracing
   X-Trace-Id: t1735228800a1b2c3d4e5f6
   X-Request-Id: r1735228800f6e5d4c3b2a1
   X-Trace-Source: PULSE-WEB:POST/api/orders

3. Analytics Event
   event: button_click
   trace_id: t1735228800a1b2c3d4e5f6  (links to API call)
   session_id: session_1735228800_abc
```

**Result:** Complete visibility into what happened, where, when, and why.

---

## References

### **Official Standards**
- `contracts/standards/tracing/README.md`
- `contracts/standards/analytics/README.md`
- `contracts/standards/user-actions/README.md`

### **TypeScript Implementation**
- `src/types/contracts/` - All TypeScript types

### **Documentation**
- `docs/FRONTEND_TRACING_AND_ANALYTICS.md` - Complete usage guide
- `docs/CONTRACTS_STRUCTURE.md` - Structure overview
- `.augment/rules.md` - Development rules (includes standards reference)

