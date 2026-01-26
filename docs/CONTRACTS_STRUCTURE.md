# Contracts Structure - Complete Overview

## Summary

**Standardized and consolidated** all frontend analytics and tracing:
- ✅ Created official standards in `contracts/standards/`
- ✅ Implemented TypeScript types in `src/types/contracts/`
- ✅ Removed duplicates across the codebase
- ✅ Added clear references to standards

---

## Structure

### **1. Official Standards** (Root `contracts/` directory)

```
contracts/
└── standards/
    ├── tracing/
    │   └── README.md                    # Distributed tracing standard
    ├── analytics/
    │   └── README.md                    # Analytics standard (NEW)
    └── user-actions/
        └── README.md                    # User action standard (NEW)
```

### **2. TypeScript Implementation** (`src/types/contracts/`)

```
src/types/contracts/
├── index.ts               # Central export
├── tracing.ts             # Implements: contracts/standards/tracing/README.md
├── analytics.ts           # Implements: contracts/standards/analytics/README.md
└── user-actions.ts        # Implements: contracts/standards/user-actions/README.md
```

### **3. Frontend Implementation** (`src/`)

```
src/
├── utils/
│   ├── tracingContext.ts          # Tracing context manager
│   └── tracing.ts                 # ID generation utilities
│
├── services/
│   └── analytics/
│       ├── README.md              # Implementation guide
│       ├── index.ts               # Service factory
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

## Contract Mapping

### **Distributed Tracing**

| Layer | File | Purpose |
|-------|------|---------|
| **Standard** | `contracts/standards/tracing/README.md` | Official tracing specification |
| **TypeScript** | `src/types/contracts/tracing.ts` | TypeScript types |
| **Implementation** | `src/utils/tracingContext.ts` | Context manager |
| **Implementation** | `src/utils/tracing.ts` | ID generation |
| **Implementation** | `src/api/client.ts` | Axios interceptor |

**Flow:**
```
Standard → TypeScript Types → Implementation → Usage
```

---

### **Analytics Tracking**

| Layer | File | Purpose |
|-------|------|---------|
| **Standard** | `contracts/standards/analytics/README.md` | Analytics standard |
| **TypeScript** | `src/types/contracts/analytics.ts` | TypeScript types |
| **Implementation** | `src/services/analytics/` | Service implementations |
| **Hook** | `src/hooks/useTrackedAction.ts` | React hook |

**Flow:**
```
Contract → TypeScript Types → Service Implementation → React Hook → Usage
```

---

### **User Action Context**

| Layer | File | Purpose |
|-------|------|---------|
| **Standard** | `contracts/standards/user-actions/README.md` | User action standard |
| **TypeScript** | `src/types/contracts/user-actions.ts` | TypeScript types |
| **Hook** | `src/hooks/useActionContext.ts` | React hook |
| **Implementation** | `src/api/client.ts` | Axios interceptor |

**Flow:**
```
Contract → TypeScript Types → React Hook → Axios Interceptor → Backend
```

---

## How They Work Together

### **Complete Request Flow**

```
User clicks "Place Order" button
         ↓
1. Analytics Event (useTrackedAction)
   └─ Includes: trace_id, session_id, timestamp
         ↓
2. User Action Context (useActionContext)
   └─ Creates: { action: 'place_order', component: 'OrderForm' }
         ↓
3. API Call (ordersApi.createOrder)
   └─ Axios Interceptor adds headers:
      ├─ Tracing: X-Trace-Id, X-Request-Id, X-Trace-Source
      └─ User Action: X-User-Action, X-User-Component, X-User-Page
         ↓
4. Backend receives complete context:
   ├─ What: place_order (user action)
   ├─ Where: OrderForm on /trading/orders
   ├─ When: t1735228800... (trace_id)
   └─ Context: metadata
```

---

## Import Guide

### **Always use the central export:**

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

### **Don't import from individual files:**

```typescript
// ❌ Don't do this
import type { TracingContext } from '@/types/errors';
import type { IAnalyticsService } from '@/services/analytics/types';
import type { UserActionContext } from '@/api/client';

// ✅ Do this instead
import type {
  TracingContext,
  IAnalyticsService,
  UserActionContext,
} from '@/types/contracts';
```

---

## Documentation Index

### **Official Standards**
1. `contracts/standards/tracing/README.md` - Distributed tracing standard
2. `contracts/standards/analytics/README.md` - Analytics standard
3. `contracts/standards/user-actions/README.md` - User action standard

### **TypeScript Implementation**
4. `src/types/contracts/` - TypeScript types implementing standards

### **Implementation Guides**
5. `src/services/analytics/README.md` - Analytics implementation
6. `docs/FRONTEND_TRACING_AND_ANALYTICS.md` - Complete guide
7. `docs/USER_INTERACTION_TRACKING.md` - User tracking guide

### **Migration**
8. `docs/CONTRACTS_MIGRATION.md` - Migration guide

---

## Benefits

✅ **Standards-Based** - Implements official contracts from `contracts/`  
✅ **Single Source of Truth** - No duplicate type definitions  
✅ **Clear References** - Every file references its contract  
✅ **Type-Safe** - TypeScript enforces contract compliance  
✅ **Integrated** - Tracing + Analytics + User Actions work together  
✅ **Documented** - Clear documentation at every level

---

## Summary

**Before:**
- Types scattered across multiple files
- No official standards
- Duplicated definitions
- Unclear references

**After:**
- Official standards in `contracts/standards/`
- TypeScript implementation in `src/types/contracts/`
- Clear references: Standard → TypeScript → Implementation
- Single source of truth for all shared types

**Result:**
Complete traceability from official standard → TypeScript types → implementation → usage.

