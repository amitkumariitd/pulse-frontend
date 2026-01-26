# Analytics Service - Setup Guide

## What You Have Now

✅ **Dummy analytics service** that logs to console  
✅ **Ready to swap** for real analytics (Google Analytics, PostHog, etc.)  
✅ **Automatic tracing** - Every event includes trace_id  
✅ **Multiple implementations** ready to use  

---

## Current Setup (Development)

**Right now:** All analytics events log to browser console

```javascript
[Analytics] order_placed {
  order_id: '123',
  trace_id: 't1735228800a1b2c3d4e5f6',
  session_id: 'session_1735228800_abc',
  timestamp: '2024-01-26T10:30:00.000Z'
}
```

**No configuration needed!** Just use it:

```typescript
import { analytics } from '@/services/analytics';

analytics.track('order_placed', { order_id: '123' });
```

---

## How to Use

### **Option 1: Direct API**

```typescript
import { analytics } from '@/services/analytics';

// Track event
analytics.track('button_clicked', {
  button_id: 'place_order',
  component: 'OrderForm',
});

// Identify user
analytics.identify('user_123', {
  email: 'user@example.com',
});

// Track page view
analytics.page('/orders');

// Reset on logout
analytics.reset();
```

### **Option 2: useTrackedAction Hook** (Recommended)

```typescript
import { useTrackedAction } from '@/hooks/useTrackedAction';

function OrderForm() {
  const { track } = useTrackedAction();

  const handleSubmit = () => {
    track({
      action: 'order_placed',
      component: 'OrderForm',
      order_id: '123',
    });
  };
}
```

### **Option 3: TrackedButton Component**

```typescript
import { TrackedButton } from '@/components/TrackedButton/TrackedButton';

<TrackedButton
  trackingId="place_order"
  trackingMetadata={{ form: 'order_form' }}
  onClick={handleSubmit}
>
  Place Order
</TrackedButton>
```

---

## When You're Ready for Production

### **Option A: Google Analytics (Free)**

```bash
# 1. Get GA4 tracking ID from https://analytics.google.com
# 2. Add to .env
echo "VITE_GA_TRACKING_ID=G-XXXXXXXXXX" >> .env
```

```typescript
// 3. Update src/services/analytics/index.ts
import { GoogleAnalyticsService } from './GoogleAnalyticsService';

function createAnalyticsService(): IAnalyticsService {
  if (import.meta.env.PROD) {
    return new GoogleAnalyticsService(import.meta.env.VITE_GA_TRACKING_ID);
  }
  return new ConsoleAnalyticsService();
}
```

**Done!** All events now go to Google Analytics.

---

### **Option B: PostHog (Open Source)**

```bash
# 1. Sign up at https://posthog.com or self-host
# 2. Install PostHog
npm install posthog-js

# 3. Add to .env
echo "VITE_POSTHOG_KEY=phc_xxxxxxxxxxxxx" >> .env
echo "VITE_POSTHOG_HOST=https://app.posthog.com" >> .env
```

```typescript
// 4. Update src/services/analytics/index.ts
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

**Done!** All events now go to PostHog.

---

### **Option C: Your Own Backend**

```bash
# 1. Create backend endpoint: POST /api/analytics/track
```

```typescript
// 2. Update src/services/analytics/index.ts
import { BackendAnalyticsService } from './BackendAnalyticsService';

function createAnalyticsService(): IAnalyticsService {
  return new BackendAnalyticsService('/api/analytics');
}
```

**Done!** All events now go to your backend.

---

## What Gets Tracked Automatically

Every event includes:

```javascript
{
  // Your data
  event: 'order_placed',
  order_id: '123',
  
  // Automatically added
  trace_id: 't1735228800a1b2c3d4e5f6',  // Links to API calls
  request_id: 'r1735228800f6e5d4c3b2a1',
  session_id: 'session_1735228800_abc',
  user_id: 'user_123',                   // If identified
  timestamp: '2024-01-26T10:30:00.000Z',
  url: 'http://localhost:5174/orders',
  referrer: 'http://localhost:5174/',
}
```

---

## Files Created

```
src/services/analytics/
├── types.ts                        # Analytics interfaces
├── index.ts                        # Main export (swap here!)
├── ConsoleAnalyticsService.ts      # Dummy (current)
├── GoogleAnalyticsService.ts       # Google Analytics
├── PostHogService.ts               # PostHog
├── BackendAnalyticsService.ts      # Your backend
└── README.md                       # Full documentation
```

---

## Testing

### **Development (Console)**

1. Open browser console
2. Click a button or submit a form
3. See analytics events logged:

```
[Analytics] button_click { button_id: 'place_order', ... }
```

### **Production (Real Analytics)**

1. Switch to real analytics service (see above)
2. Deploy to production
3. Check your analytics dashboard
4. See events flowing in!

---

## Next Steps

1. ✅ **Use it now** - It's already working with console logging
2. ⏳ **Later** - Swap to real analytics when ready
3. 🎯 **Track what matters** - Order placed, errors, feature usage

---

## Summary

**Current:** Dummy analytics (console logging)  
**Ready:** Swap to Google Analytics, PostHog, or your backend  
**Easy:** Just change one line in `src/services/analytics/index.ts`  
**Automatic:** Includes trace_id, session_id, timestamp, etc.  

**You're all set!** 🎉

