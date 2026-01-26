# Passing User Action Context to Backend

## Overview

When a user triggers an API call (clicks a button, submits a form), we pass **action context** to the backend via HTTP headers. This helps the backend:

1. **Log which UI action triggered the request** - Better debugging
2. **Apply action-specific logic** - Different rate limits, validation rules
3. **Track user behavior** - Analytics and audit trails
4. **Detect suspicious patterns** - Security monitoring
5. **Optimize processing** - Priority queues based on action type

---

## HTTP Headers Sent to Backend

### **Simple Example**

User clicks "Place Order" button:

```http
POST /api/orders HTTP/1.1
X-Trace-Id: t1735228800a1b2c3d4e5f6
X-Request-Id: r1735228800f6e5d4c3b2a1
X-User-Action: place_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
```

### **With Metadata**

User retries after an error:

```http
POST /api/orders HTTP/1.1
X-Trace-Id: t1735228800a1b2c3d4e5f6
X-Request-Id: r1735228801a2b3c4d5e6f7
X-User-Action: retry_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
X-User-Metadata: {"previous_error":"INVALID_INSTRUMENT","retry_count":1}
```

---

## Frontend Implementation

### **Step 1: Use the Hook**

```typescript
import { useActionContext } from '@/hooks/useActionContext';

function OrderForm() {
  const actionContext = useActionContext('OrderForm');

  const handleSubmit = async (data: OrderData) => {
    // Pass action context to API
    await ordersApi.createOrder(data, {
      userActionContext: actionContext.create('place_order', {
        instrument: data.instrument,
        side: data.side,
      }),
    });
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### **Step 2: Different Actions for Different Scenarios**

```typescript
// Initial submission
actionContext.create('place_order')

// Retry after error
actionContext.create('retry_order', {
  previous_error: errorCode,
  retry_count: 1,
})

// Auto-refresh
actionContext.create('refresh_orders', {
  auto: true,
  interval: 30000,
})

// Bulk action
actionContext.create('cancel_all_orders', {
  order_count: 5,
})
```

---

## Backend Implementation (Python Example)

### **Extract Headers in Middleware**

```python
# middleware/action_context.py
from fastapi import Request

def extract_action_context(request: Request) -> dict:
    """Extract user action context from headers"""
    return {
        'action': request.headers.get('X-User-Action'),
        'component': request.headers.get('X-User-Component'),
        'page': request.headers.get('X-User-Page'),
        'metadata': json.loads(request.headers.get('X-User-Metadata', '{}')),
    }
```

### **Use in Endpoint**

```python
# api/orders.py
@app.post("/api/orders")
async def create_order(
    request: Request,
    order_data: CreateOrderRequest,
    context: RequestContext = Depends(get_request_context)
):
    action_context = extract_action_context(request)
    
    # Log with action context
    logger.info(
        "Order creation request",
        trace_id=context.trace_id,
        user_action=action_context['action'],
        component=action_context['component'],
        instrument=order_data.instrument,
    )
    
    # Apply action-specific logic
    if action_context['action'] == 'retry_order':
        # More lenient validation for retries
        # Or skip certain checks
        pass
    
    # Process order
    order = await order_service.create_order(order_data, action_context)
    
    return order
```

### **Store in Database**

```python
# Store action context in orders table
INSERT INTO orders (
    order_id,
    instrument,
    quantity,
    trace_id,
    user_action,      -- 'place_order', 'retry_order', etc.
    user_component,   -- 'OrderForm'
    user_page,        -- '/trading/orders'
    created_at
) VALUES (...)
```

---

## Common Action Names

### **Order Management**
- `place_order` - Initial order placement
- `retry_order` - Retry after error
- `cancel_order` - Cancel single order
- `cancel_all_orders` - Cancel multiple orders
- `modify_order` - Modify existing order

### **Data Fetching**
- `refresh_orders` - Manual refresh
- `auto_refresh_orders` - Auto-refresh/polling
- `load_more_orders` - Pagination
- `search_orders` - Search/filter

### **Settings**
- `update_settings` - Change user settings
- `reset_settings` - Reset to defaults

### **Authentication**
- `login` - User login
- `logout` - User logout
- `refresh_token` - Token refresh

---

## Benefits for Backend

### **1. Better Logging**

```python
# Before (no context)
[INFO] POST /api/orders - 400 INVALID_INSTRUMENT

# After (with context)
[INFO] POST /api/orders
  action: retry_order
  component: OrderForm
  page: /trading/orders
  previous_error: INVALID_INSTRUMENT
  trace_id: t1735228800a1b2c3d4e5f6
  status: 400
  error: INVALID_INSTRUMENT
```

### **2. Action-Specific Rate Limiting**

```python
# Different rate limits for different actions
RATE_LIMITS = {
    'place_order': '10/minute',
    'retry_order': '5/minute',      # More restrictive
    'refresh_orders': '60/minute',  # More lenient
    'auto_refresh_orders': '120/minute',
}

rate_limit = RATE_LIMITS.get(action_context['action'], '10/minute')
```

### **3. Security Monitoring**

```python
# Detect suspicious patterns
if action_context['action'] == 'place_order':
    # Check if user is placing too many orders
    recent_orders = get_recent_orders(user_id, minutes=5)
    if len(recent_orders) > 10:
        raise TooManyOrdersError()

# Detect bot behavior
if action_context['action'] == 'auto_refresh_orders':
    # Auto-refresh is expected
    pass
else:
    # Manual action - check for bot patterns
    check_for_bot_behavior(user_id, action_context)
```

### **4. Analytics**

```python
# Track which UI actions lead to errors
analytics.track('api_error', {
    'endpoint': '/api/orders',
    'error_code': 'INVALID_INSTRUMENT',
    'user_action': action_context['action'],
    'component': action_context['component'],
    'trace_id': context.trace_id,
})
```

---

## Complete Example

See `src/components/examples/OrderFormWithActionContext.tsx` for a working example.

---

## Summary

### **Frontend sends:**
```
X-User-Action: place_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
```

### **Backend receives and uses for:**
- ✅ Better logging and debugging
- ✅ Action-specific rate limiting
- ✅ Security monitoring
- ✅ Analytics and metrics
- ✅ Audit trails in database

### **Result:**
Complete visibility into user behavior from UI click → API call → Database write.

