# Action Context - Quick Start

## What Is This?

When a user clicks a button that triggers an API call, we send **action context** to the backend:

```
X-User-Action: place_order
X-User-Component: OrderForm  
X-User-Page: /trading/orders
```

This tells the backend **what UI action** triggered the request.

---

## Why?

### **Backend Benefits:**
1. **Better Logs** - Know which button was clicked
2. **Smarter Logic** - Different rate limits for different actions
3. **Security** - Detect bots and suspicious patterns
4. **Analytics** - Track which UI actions cause errors
5. **Audit Trail** - Store in database for compliance

---

## How to Use (Frontend)

### **Step 1: Import the Hook**

```typescript
import { useActionContext } from '@/hooks/useActionContext';
```

### **Step 2: Create Context in Component**

```typescript
function OrderForm() {
  const actionContext = useActionContext('OrderForm');
  
  // ...
}
```

### **Step 3: Pass to API Call**

```typescript
const handleSubmit = async (data) => {
  await ordersApi.createOrder(data, {
    userActionContext: actionContext.create('place_order'),
  });
};
```

**That's it!** The API client automatically adds the headers.

---

## Examples

### **Basic: Place Order**

```typescript
const actionContext = useActionContext('OrderForm');

await ordersApi.createOrder(data, {
  userActionContext: actionContext.create('place_order'),
});
```

**Headers sent:**
```
X-User-Action: place_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
```

---

### **With Metadata: Retry**

```typescript
await ordersApi.createOrder(data, {
  userActionContext: actionContext.create('retry_order', {
    previous_error: 'INVALID_INSTRUMENT',
    retry_count: 1,
  }),
});
```

**Headers sent:**
```
X-User-Action: retry_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
X-User-Metadata: {"previous_error":"INVALID_INSTRUMENT","retry_count":1}
```

---

### **Different Actions**

```typescript
// Initial submission
actionContext.create('place_order')

// Retry after error
actionContext.create('retry_order')

// Cancel order
actionContext.create('cancel_order')

// Refresh data
actionContext.create('refresh_orders')

// Auto-refresh (polling)
actionContext.create('auto_refresh_orders')

// Bulk action
actionContext.create('cancel_all_orders', { count: 5 })
```

---

## Backend Usage (Python Example)

### **Extract Headers**

```python
@app.post("/api/orders")
async def create_order(request: Request, order_data: CreateOrderRequest):
    # Extract action context
    user_action = request.headers.get('X-User-Action')
    user_component = request.headers.get('X-User-Component')
    user_page = request.headers.get('X-User-Page')
    
    # Log with context
    logger.info(
        "Order request",
        action=user_action,
        component=user_component,
        page=user_page,
        trace_id=request.headers.get('X-Trace-Id'),
    )
    
    # Apply action-specific logic
    if user_action == 'retry_order':
        # More lenient validation
        pass
    
    # Process order...
```

### **Store in Database**

```sql
INSERT INTO orders (
    order_id,
    instrument,
    quantity,
    user_action,     -- 'place_order'
    user_component,  -- 'OrderForm'
    trace_id,
    created_at
) VALUES (...)
```

---

## Common Action Names

| Action | When to Use |
|--------|-------------|
| `place_order` | Initial order placement |
| `retry_order` | Retry after error |
| `cancel_order` | Cancel single order |
| `cancel_all_orders` | Cancel multiple orders |
| `refresh_orders` | Manual refresh button |
| `auto_refresh_orders` | Auto-refresh/polling |
| `modify_order` | Modify existing order |
| `search_orders` | Search/filter |

---

## Complete Example

See `src/components/examples/OrderFormWithActionContext.tsx`

---

## What Gets Sent?

### **Headers:**
```
X-User-Action: place_order
X-User-Component: OrderForm
X-User-Page: /trading/orders
X-User-Metadata: {"instrument":"NSE:RELIANCE"}
```

### **Plus Existing Tracing Headers:**
```
X-Trace-Id: t1735228800a1b2c3d4e5f6
X-Request-Id: r1735228800f6e5d4c3b2a1
X-Trace-Source: PULSE-WEB:POST/api/orders
X-Span-Source: PULSE-WEB:POST/api/orders
```

---

## Summary

✅ **Simple to use** - Just one hook  
✅ **Automatic** - Headers added by API client  
✅ **Flexible** - Add metadata as needed  
✅ **Powerful** - Backend gets full context  

**Result:** Backend knows exactly which UI action triggered each API call!

