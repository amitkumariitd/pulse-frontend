# User Interaction Tracking - Quick Start Guide

## Overview

Yes, people **absolutely track button clicks and user interactions** in production apps! This is critical for:
- 📊 **Analytics**: Understanding feature usage
- 🐛 **Debugging**: Reconstructing user sessions when issues occur
- 🎯 **Product Decisions**: A/B testing, conversion tracking
- 💬 **Support**: Helping users by seeing what they did

## What We've Built

### 1. **useTrackedAction Hook** (`src/hooks/useTrackedAction.ts`)
Automatically includes tracing context (trace_id, request_id) in all tracking events.

```typescript
const { track, trackClick, trackFormSubmit } = useTrackedAction();

// Track any action
track({
  action: 'button_click',
  button_id: 'place_order',
  component: 'OrderForm',
});
```

### 2. **TrackedButton Component** (`src/components/TrackedButton/TrackedButton.tsx`)
Drop-in replacement for MUI Button with automatic tracking.

```typescript
<TrackedButton
  trackingId="place_order_button"
  trackingMetadata={{ form: 'order_form' }}
  onClick={handleSubmit}
>
  Place Order
</TrackedButton>
```

### 3. **Complete Example** (`src/components/examples/TrackedOrderFormExample.tsx`)
Shows all patterns in action:
- Form view tracking
- Field change tracking
- Submit tracking
- Error interaction tracking
- Success interaction tracking

---

## Quick Examples

### Track a Button Click

```typescript
import { useTrackedAction } from '@/hooks/useTrackedAction';

function MyComponent() {
  const { trackClick } = useTrackedAction();

  return (
    <Button onClick={() => trackClick('my_button', { page: 'home' })}>
      Click Me
    </Button>
  );
}
```

### Track Form Submission

```typescript
const { trackFormSubmit } = useTrackedAction();

const handleSubmit = (data) => {
  trackFormSubmit('order_form', {
    instrument: data.instrument,
    quantity: data.quantity,
  });
  
  submitOrder(data);
};
```

### Track Error Interactions

```typescript
const { trackErrorInteraction } = useTrackedAction();

const handleRetry = () => {
  trackErrorInteraction(errorCode, 'retry', {
    component: 'OrderForm',
  });
  
  retryOrder();
};
```

---

## What Gets Tracked?

Every tracking event automatically includes:

```javascript
{
  // Your metadata
  action: 'button_click',
  button_id: 'place_order',
  component: 'OrderForm',
  
  // Automatically added
  trace_id: 't1735228800a1b2c3d4e5f6',
  request_id: 'r1735228800f6e5d4c3b2a1',
  timestamp: '2024-01-26T10:30:00.000Z'
}
```

This means you can:
1. **Correlate user actions with API calls** using the same trace_id
2. **Reconstruct user sessions** by filtering logs by trace_id
3. **Debug issues** by seeing exactly what the user did before an error

---

## Example: Complete User Journey

```typescript
// 1. User lands on page
[User Action] {
  action: 'form_view',
  form_id: 'order_form',
  trace_id: 't1735228800a1b2c3d4e5f6',
  timestamp: '2024-01-26T10:30:00.000Z'
}

// 2. User fills instrument field
[User Action] {
  action: 'form_field_change',
  form_id: 'order_form',
  field: 'instrument',
  trace_id: 't1735228800a1b2c3d4e5f6',
  timestamp: '2024-01-26T10:30:15.000Z'
}

// 3. User fills quantity field
[User Action] {
  action: 'form_field_change',
  form_id: 'order_form',
  field: 'quantity',
  trace_id: 't1735228800a1b2c3d4e5f6',
  timestamp: '2024-01-26T10:30:20.000Z'
}

// 4. User clicks submit
[User Action] {
  action: 'form_submit',
  form_id: 'order_form',
  instrument: 'NSE:RELIANCE',
  quantity: '100',
  trace_id: 't1735228800a1b2c3d4e5f6',
  timestamp: '2024-01-26T10:30:25.000Z'
}

// 5. API request sent (from API client)
[API Request] {
  method: 'POST',
  url: '/api/orders',
  trace_id: 't1735228800a1b2c3d4e5f6',
  request_id: 'r1735228800f6e5d4c3b2a1',
  span_source: 'PULSE-WEB:POST/api/orders'
}

// 6. API response received
[API Response] {
  status: 202,
  trace_id: 't1735228800a1b2c3d4e5f6',
  span_source: 'PULSE-WEB:POST/api/orders->GAPI:POST/api/orders'
}

// 7. Success tracked
[User Action] {
  action: 'form_submit_success',
  form_id: 'order_form',
  order_id: 'ord_123',
  trace_id: 't1735228800a1b2c3d4e5f6',
  timestamp: '2024-01-26T10:30:26.000Z'
}
```

**Notice:** All events share the same `trace_id`! This lets you reconstruct the entire user journey.

---

## Integration with Analytics Services

The `useTrackedAction` hook is ready to integrate with:

### Google Analytics
```typescript
if (window.gtag) {
  window.gtag('event', metadata.action, event);
}
```

### Mixpanel
```typescript
if (window.mixpanel) {
  window.mixpanel.track(metadata.action, event);
}
```

### Custom Analytics Endpoint
```typescript
fetch('/api/analytics', {
  method: 'POST',
  body: JSON.stringify(event),
});
```

---

## Best Practices

### ✅ Track These
- **Critical actions**: Place Order, Submit Payment, Sign Up
- **Navigation**: Page views, tab switches
- **Errors**: Error views, retry clicks, dismiss clicks
- **Feature usage**: Filter applied, settings changed
- **Form interactions**: Field changes, validation errors

### ❌ Don't Track These
- Every single mouse movement (too noisy)
- Sensitive data (passwords, credit cards)
- Personally identifiable information without consent
- Actions that happen too frequently (scroll events)

---

## Real-World Use Cases

### 1. Debugging Production Issues
**User reports:** "I clicked Place Order but nothing happened"

**You can see:**
```
trace_id: t1735228800a1b2c3d4e5f6
- 10:30:00 - form_view
- 10:30:15 - form_field_change (instrument)
- 10:30:20 - form_field_change (quantity)
- 10:30:25 - button_click (place_order)
- 10:30:26 - form_submit_error (INVALID_INSTRUMENT)
```

**Conclusion:** User entered invalid instrument format.

### 2. A/B Testing
Track which variant users interact with:
```typescript
trackClick('cta_button', {
  variant: 'blue_button',  // or 'green_button'
  test_id: 'button_color_test',
});
```

### 3. Conversion Funnel
Track the complete journey:
```
form_view → field_changes → form_submit → payment_view → payment_submit → success
```

Identify where users drop off.

---

## Next Steps

1. **Try the example**: Run `src/components/examples/TrackedOrderFormExample.tsx`
2. **Add tracking to your components**: Use `useTrackedAction` hook
3. **Use TrackedButton**: Replace critical buttons with `TrackedButton`
4. **Integrate analytics**: Connect to your analytics service
5. **Monitor in production**: Watch user behavior and debug issues

---

## Documentation

- **Full Guide**: `docs/USER_INTERACTION_TRACKING.md`
- **Tracing Guide**: `docs/TRACING.md`
- **API Guide**: `src/api/README.md`

