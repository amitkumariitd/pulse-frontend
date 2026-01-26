# Analytics Service

Pluggable analytics service with support for multiple providers.

## Quick Start

```typescript
import { analytics } from '@/services/analytics';

// Track an event
analytics.track('order_placed', {
  order_id: '123',
  instrument: 'NSE:RELIANCE',
  quantity: 100,
});

// Identify a user
analytics.identify('user_123', {
  email: 'user@example.com',
  name: 'John Doe',
});

// Track page view
analytics.page('/orders');

// Reset on logout
analytics.reset();
```

**That's it!** The service automatically includes trace_id and other context.

---

## Current Implementation

**Development:** `ConsoleAnalyticsService` - Logs to browser console  
**Production:** `ConsoleAnalyticsService` - Same (ready to swap)

---

## Available Implementations

### 1. **ConsoleAnalyticsService** (Default)
Logs events to browser console. Perfect for development.

**No setup required** - works out of the box!

### 2. **GoogleAnalyticsService**
Google Analytics 4 (GA4) integration.

**Setup:**
```bash
# 1. Add to .env
VITE_GA_TRACKING_ID=G-XXXXXXXXXX

# 2. Update src/services/analytics/index.ts
import { GoogleAnalyticsService } from './GoogleAnalyticsService';

function createAnalyticsService(): IAnalyticsService {
  if (import.meta.env.PROD) {
    return new GoogleAnalyticsService(import.meta.env.VITE_GA_TRACKING_ID);
  }
  return new ConsoleAnalyticsService();
}
```

### 3. **PostHogService**
PostHog (open-source analytics) integration.

**Setup:**
```bash
# 1. Install PostHog
npm install posthog-js

# 2. Add to .env
VITE_POSTHOG_KEY=phc_xxxxxxxxxxxxx
VITE_POSTHOG_HOST=https://app.posthog.com

# 3. Update src/services/analytics/index.ts
import { PostHogService } from './PostHogService';

function createAnalyticsService(): IAnalyticsService {
  if (import.meta.env.PROD) {
    return new PostHogService(
      import.meta.env.VITE_POSTHOG_KEY,
      import.meta.env.VITE_POSTHOG_HOST
    );
  }
  return new ConsoleAnalyticsService();
}
```

### 4. **BackendAnalyticsService**
Send events to your own backend API.

**Setup:**
```bash
# 1. Create backend endpoints:
# POST /api/analytics/track
# POST /api/analytics/identify
# POST /api/analytics/page
# POST /api/analytics/reset

# 2. Update src/services/analytics/index.ts
import { BackendAnalyticsService } from './BackendAnalyticsService';

function createAnalyticsService(): IAnalyticsService {
  return new BackendAnalyticsService('/api/analytics');
}
```

---

## Usage with Hooks

### **useTrackedAction Hook**

```typescript
import { useTrackedAction } from '@/hooks/useTrackedAction';

function OrderForm() {
  const { track, trackClick, trackFormSubmit } = useTrackedAction();

  const handleSubmit = () => {
    trackFormSubmit('order_form', {
      instrument: 'NSE:RELIANCE',
      quantity: 100,
    });
  };

  return (
    <Button onClick={() => trackClick('place_order')}>
      Place Order
    </Button>
  );
}
```

### **TrackedButton Component**

```typescript
import { TrackedButton } from '@/components/TrackedButton/TrackedButton';

function OrderForm() {
  return (
    <TrackedButton
      trackingId="place_order"
      trackingMetadata={{ form: 'order_form' }}
      onClick={handleSubmit}
    >
      Place Order
    </TrackedButton>
  );
}
```

---

## What Gets Tracked?

Every event automatically includes:

```javascript
{
  // Your data
  event: 'order_placed',
  properties: {
    order_id: '123',
    instrument: 'NSE:RELIANCE',
    
    // Automatically added
    trace_id: 't1735228800a1b2c3d4e5f6',
    request_id: 'r1735228800f6e5d4c3b2a1',
    session_id: 'session_1735228800_abc123',
    user_id: 'user_123',
    timestamp: '2024-01-26T10:30:00.000Z',
    url: 'http://localhost:5174/orders',
    referrer: 'http://localhost:5174/',
  }
}
```

---

## Creating a Custom Service

Implement the `IAnalyticsService` interface:

```typescript
import type { IAnalyticsService, UserProperties } from './types';

export class MyCustomService implements IAnalyticsService {
  init(): void {
    // Initialize your service
  }

  track(event: string, properties: Record<string, any> = {}): void {
    // Send event to your analytics platform
  }

  identify(userId: string, properties: UserProperties = {} as UserProperties): void {
    // Identify user
  }

  page(page: string, properties: Record<string, any> = {}): void {
    // Track page view
  }

  reset(): void {
    // Reset on logout
  }
}
```

Then use it in `src/services/analytics/index.ts`:

```typescript
import { MyCustomService } from './MyCustomService';

function createAnalyticsService(): IAnalyticsService {
  return new MyCustomService();
}
```

---

## Best Practices

✅ **Always use the analytics singleton** - `import { analytics } from '@/services/analytics'`  
✅ **Track meaningful events** - Order placed, error occurred, feature used  
✅ **Include context** - Add relevant properties to events  
✅ **Fail silently** - Analytics should never break the app  
✅ **Respect privacy** - Don't track sensitive data  

❌ **Don't track PII** - Passwords, credit cards, etc.  
❌ **Don't track too much** - Every mouse movement is overkill  
❌ **Don't block UI** - Analytics should be async  

---

## Examples

See:
- `src/components/examples/TrackedOrderFormExample.tsx` - Complete example
- `src/hooks/useTrackedAction.ts` - Tracking hook
- `src/components/TrackedButton/TrackedButton.tsx` - Tracked button component

