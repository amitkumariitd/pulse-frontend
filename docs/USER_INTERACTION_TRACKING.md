# User Interaction Tracking with Tracing

This guide shows how to track user interactions (button clicks, form submissions, navigation) with distributed tracing context.

## Why Track User Interactions?

### Benefits
1. **Debugging**: Understand what the user did before an error occurred
2. **Analytics**: Track feature usage and user flows
3. **Performance**: Measure time between user actions
4. **Support**: Reconstruct user sessions when investigating issues
5. **A/B Testing**: Track which variant users interacted with

### What to Track
- ✅ Button clicks (especially CTAs like "Place Order", "Submit")
- ✅ Form submissions and validation errors
- ✅ Navigation events (page changes, tab switches)
- ✅ Feature usage (filters applied, settings changed)
- ✅ Error interactions (retry button, dismiss error)

---

## Pattern 1: Basic Click Tracking

### Simple Button Click Tracking

```typescript
import { tracingContext } from '@/utils/tracingContext';

function OrderForm() {
  const handlePlaceOrderClick = () => {
    const trace = tracingContext.getContext();
    
    // Log the interaction with tracing context
    console.log('[User Action]', {
      action: 'button_click',
      button: 'place_order',
      component: 'OrderForm',
      trace_id: trace?.trace_id,
      timestamp: new Date().toISOString(),
    });
    
    // Then proceed with the actual action
    submitOrder();
  };

  return (
    <Button onClick={handlePlaceOrderClick}>
      Place Order
    </Button>
  );
}
```

---

## Pattern 2: Reusable Tracking Hook

### useTrackedAction Hook

```typescript
// src/hooks/useTrackedAction.ts
import { useCallback } from 'react';
import { tracingContext } from '@/utils/tracingContext';

interface TrackingMetadata {
  action: string;
  component: string;
  [key: string]: any;
}

export function useTrackedAction() {
  const track = useCallback((metadata: TrackingMetadata, callback?: () => void) => {
    const trace = tracingContext.getContext();
    
    // Log the action with tracing context
    const event = {
      ...metadata,
      trace_id: trace?.trace_id,
      request_id: trace?.request_id,
      timestamp: new Date().toISOString(),
    };
    
    // Log to console (in dev) or send to analytics service (in prod)
    if (import.meta.env.DEV) {
      console.log('[User Action]', event);
    } else {
      // Send to analytics service (e.g., Google Analytics, Mixpanel)
      // analytics.track(event);
    }
    
    // Execute the callback
    callback?.();
  }, []);

  return { track };
}
```

**Usage:**
```typescript
function OrderForm() {
  const { track } = useTrackedAction();

  const handleSubmit = (data: OrderData) => {
    track({
      action: 'form_submit',
      component: 'OrderForm',
      instrument: data.instrument,
      side: data.side,
    }, () => {
      // Actual submit logic
      submitOrder(data);
    });
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

---

## Pattern 3: Tracked Button Component

### TrackedButton Component

```typescript
// src/components/TrackedButton/TrackedButton.tsx
import { Button, ButtonProps } from '@mui/material';
import { useTrackedAction } from '@/hooks/useTrackedAction';

interface TrackedButtonProps extends ButtonProps {
  trackingId: string;
  trackingMetadata?: Record<string, any>;
}

export function TrackedButton({
  trackingId,
  trackingMetadata = {},
  onClick,
  children,
  ...buttonProps
}: TrackedButtonProps) {
  const { track } = useTrackedAction();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    // Track the click
    track({
      action: 'button_click',
      button_id: trackingId,
      ...trackingMetadata,
    });

    // Call original onClick handler
    onClick?.(event);
  };

  return (
    <Button {...buttonProps} onClick={handleClick}>
      {children}
    </Button>
  );
}
```

**Usage:**
```typescript
function OrderForm() {
  return (
    <TrackedButton
      trackingId="place_order_button"
      trackingMetadata={{ form: 'order_form', page: 'trading' }}
      variant="contained"
      onClick={handleSubmit}
    >
      Place Order
    </TrackedButton>
  );
}
```

---

## Pattern 4: Form Interaction Tracking

### Track Form Field Changes

```typescript
function OrderForm() {
  const { track } = useTrackedAction();

  const handleInstrumentChange = (value: string) => {
    track({
      action: 'form_field_change',
      component: 'OrderForm',
      field: 'instrument',
      value: value,
    });
    
    setInstrument(value);
  };

  const handleValidationError = (errors: ValidationError[]) => {
    track({
      action: 'form_validation_error',
      component: 'OrderForm',
      errors: errors.map(e => e.field),
      error_count: errors.length,
    });
  };

  return (
    <TextField
      label="Instrument"
      onChange={(e) => handleInstrumentChange(e.target.value)}
    />
  );
}
```

---

## Pattern 5: Navigation Tracking

### Track Page/Route Changes

```typescript
// src/hooks/usePageTracking.ts
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { tracingContext } from '@/utils/tracingContext';

export function usePageTracking() {
  const location = useLocation();

  useEffect(() => {
    // Initialize new trace for page view
    const trace = tracingContext.initializeContext('GET', location.pathname);
    
    console.log('[Page View]', {
      action: 'page_view',
      path: location.pathname,
      trace_id: trace.trace_id,
      timestamp: new Date().toISOString(),
    });
  }, [location.pathname]);
}
```

**Usage in App:**
```typescript
function App() {
  usePageTracking();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/orders" element={<OrdersPage />} />
    </Routes>
  );
}
```

---

## Pattern 6: Error Interaction Tracking

### Track Error Dismissals and Retries

```typescript
function ErrorDisplay({ error, onRetry, onDismiss }: Props) {
  const { track } = useTrackedAction();

  const handleRetry = () => {
    track({
      action: 'error_retry',
      error_code: error.error.code,
      component: 'ErrorDisplay',
    });
    
    onRetry();
  };

  const handleDismiss = () => {
    track({
      action: 'error_dismiss',
      error_code: error.error.code,
      component: 'ErrorDisplay',
    });
    
    onDismiss();
  };

  return (
    <Alert severity="error">
      <AlertTitle>Error: {error.error.code}</AlertTitle>
      <Button onClick={handleRetry}>Retry</Button>
      <Button onClick={handleDismiss}>Dismiss</Button>
    </Alert>
  );
}
```

---

## Pattern 7: Complete User Journey Tracking

### Track Entire User Flow

```typescript
// Track the complete order placement journey
function OrderPage() {
  const { track } = useTrackedAction();

  useEffect(() => {
    // User landed on order page
    track({
      action: 'journey_start',
      journey: 'place_order',
      step: 'form_view',
    });
  }, []);

  const handleFormChange = (field: string, value: any) => {
    track({
      action: 'journey_progress',
      journey: 'place_order',
      step: 'form_fill',
      field,
    });
  };

  const handleSubmit = async (data: OrderData) => {
    track({
      action: 'journey_progress',
      journey: 'place_order',
      step: 'form_submit',
    });

    try {
      const response = await ordersApi.createOrder(data);
      
      track({
        action: 'journey_complete',
        journey: 'place_order',
        step: 'success',
        order_id: response.order_id,
      });
    } catch (error) {
      track({
        action: 'journey_failed',
        journey: 'place_order',
        step: 'error',
        error_code: error.response?.data?.error?.code,
      });
    }
  };

  return <OrderForm onChange={handleFormChange} onSubmit={handleSubmit} />;
}
```

---

## Best Practices

### ✅ DO
- Track critical user actions (CTAs, form submissions)
- Include trace_id in all tracking events
- Track both success and failure paths
- Use consistent event naming (e.g., `button_click`, `form_submit`)
- Track validation errors and user corrections
- Measure time between actions for performance insights

### ❌ DON'T
- Don't track every single click (too noisy)
- Don't track sensitive data (passwords, credit cards)
- Don't block UI while tracking (make it async)
- Don't track in a way that impacts performance
- Don't forget to respect user privacy settings

---

## Integration with Analytics Services

### Example: Send to Analytics Service

```typescript
// src/utils/analytics.ts
import { tracingContext } from './tracingContext';

export function trackEvent(eventName: string, properties: Record<string, any> = {}) {
  const trace = tracingContext.getContext();
  
  const event = {
    event: eventName,
    properties: {
      ...properties,
      trace_id: trace?.trace_id,
      request_id: trace?.request_id,
      timestamp: new Date().toISOString(),
    },
  };

  // Send to your analytics service
  if (import.meta.env.PROD) {
    // Google Analytics
    // gtag('event', eventName, event.properties);
    
    // Mixpanel
    // mixpanel.track(eventName, event.properties);
    
    // Custom analytics endpoint
    // fetch('/api/analytics', { method: 'POST', body: JSON.stringify(event) });
  } else {
    console.log('[Analytics]', event);
  }
}
```

---

## Example: Complete Implementation

See `src/components/examples/TrackedOrderForm.tsx` for a complete example showing all these patterns together.

