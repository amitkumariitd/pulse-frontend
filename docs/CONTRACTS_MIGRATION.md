# Contracts Migration - Summary

## What Changed

**Standardized and consolidated** all frontend analytics and tracing types into a central contracts directory.

---

## New Structure

```
src/types/contracts/
├── README.md              # Full documentation
├── index.ts               # Central export (use this!)
├── tracing.ts             # Distributed tracing contracts
├── analytics.ts           # Analytics tracking contracts
└── user-actions.ts        # User action context contracts
```

---

## Key Changes

### **1. Removed Duplicates**

**Before:**
- `src/types/errors.ts` - TracingContext, TracingHeaders
- `src/services/analytics/types.ts` - IAnalyticsService, AnalyticsEvent, UserProperties
- `src/api/client.ts` - UserActionContext
- `src/hooks/useTrackedAction.ts` - TrackingMetadata

**After:**
- `src/types/contracts/` - **Single source of truth** for all shared types

### **2. Added References to Standards**

All contracts now reference the official standards:

```typescript
/**
 * Distributed Tracing Contracts
 * 
 * @see contracts/standards/tracing/README.md - Full tracing specification
 */
```

### **3. Backward Compatibility**

Old imports still work via re-exports:

```typescript
// Old way (still works)
import type { TracingContext } from '@/types/errors';
import type { IAnalyticsService } from '@/services/analytics/types';
import type { UserActionContext } from '@/api/client';

// New way (recommended)
import type {
  TracingContext,
  IAnalyticsService,
  UserActionContext,
} from '@/types/contracts';
```

---

## Migration Guide

### **Recommended: Update Imports**

```typescript
// ❌ Old
import type { TracingContext } from '@/types/errors';
import type { IAnalyticsService } from '@/services/analytics/types';
import type { UserActionContext } from '@/api/client';
import type { TrackingMetadata } from '@/hooks/useTrackedAction';

// ✅ New
import type {
  TracingContext,
  IAnalyticsService,
  UserActionContext,
  TrackingMetadata,
} from '@/types/contracts';
```

### **No Breaking Changes**

All existing code continues to work. Old files now re-export from contracts:

```typescript
// src/types/errors.ts
export type { TracingHeaders, TracingContext } from './contracts';

// src/services/analytics/types.ts
export type { AnalyticsEvent, UserProperties, IAnalyticsService } from '../../types/contracts';

// src/api/client.ts
export type { UserActionContext } from '../types/contracts';
```

---

## What's in Contracts

### **1. Tracing Contracts** (`tracing.ts`)

Implements the distributed tracing standard from `contracts/standards/tracing/README.md`.

**Types:**
- `TracingContext` - Trace context maintained in the app
- `TracingHeaders` - HTTP headers for tracing
- `TRACING_HEADER_NAMES` - Header name constants

**Example:**
```typescript
import type { TracingContext } from '@/types/contracts';

const context: TracingContext = {
  trace_id: 't1735228800a1b2c3d4e5f6',
  trace_source: 'PULSE-WEB:POST/api/orders',
  request_id: 'r1735228800f6e5d4c3b2a1',
  request_source: 'PULSE-WEB:POST/api/orders',
  span_source: 'PULSE-WEB:POST/api/orders',
};
```

### **2. Analytics Contracts** (`analytics.ts`)

Provider-agnostic interface for analytics tracking.

**Types:**
- `IAnalyticsService` - Interface all analytics providers must implement
- `AnalyticsEvent` - Event structure
- `UserProperties` - User identification properties

**Example:**
```typescript
import type { IAnalyticsService } from '@/types/contracts';

class MyAnalyticsService implements IAnalyticsService {
  track(event: string, properties?: Record<string, any>): void {
    // Implementation
  }
  // ... other methods
}
```

### **3. User Action Contracts** (`user-actions.ts`)

Types for passing user action context to backend APIs.

**Types:**
- `UserActionContext` - Context passed to API calls
- `TrackingMetadata` - Metadata for analytics tracking
- `USER_ACTION_HEADER_NAMES` - Header name constants

**Example:**
```typescript
import type { UserActionContext } from '@/types/contracts';

const context: UserActionContext = {
  action: 'place_order',
  component: 'OrderForm',
  page: '/trading/orders',
  metadata: { instrument: 'NSE:RELIANCE' },
};
```

---

## Documentation

### **Official Standards**
- `contracts/standards/tracing/README.md` - Distributed tracing standard
- `contracts/standards/analytics/README.md` - Analytics standard
- `contracts/standards/user-actions/README.md` - User action standard

### **Implementation Guides**
- `src/services/analytics/README.md` - Analytics implementation guide
- `docs/USER_INTERACTION_TRACKING.md` - User tracking guide
- `docs/FRONTEND_TRACING_AND_ANALYTICS.md` - Complete guide

---

## Benefits

✅ **Single Source of Truth** - All shared types in one place  
✅ **Standards-Based** - References official specifications  
✅ **No Duplication** - Removed duplicate type definitions  
✅ **Better Documentation** - Clear references to standards  
✅ **Backward Compatible** - Existing code still works  
✅ **Easy to Use** - Import from `@/types/contracts`

---

## Summary

**Before:**
- Types scattered across multiple files
- Duplicated definitions
- No clear references to standards

**After:**
- All contracts in `src/types/contracts/`
- Single source of truth
- Clear references to `contracts/standards/tracing/README.md`
- Backward compatible via re-exports

**Action Required:**
- ✅ None! Everything still works
- 📝 Recommended: Update imports to use `@/types/contracts`

