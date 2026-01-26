# API Layer Architecture

This directory contains the API client and service layer for making HTTP requests to the backend.

## Structure

```
src/api/
├── base.ts              # Base API service with generic HTTP methods
├── client.ts            # Axios client with interceptors and tracing
├── index.ts             # Main exports
├── services/            # Domain-specific API services
│   ├── orders.ts        # Orders API service
│   └── index.ts         # Services exports
└── mock/                # Mock API implementations for development
    └── orders.ts        # Mock orders API
```

## Architecture

### 1. Base API Service (`base.ts`)

The `BaseApiService` class provides generic, type-safe HTTP methods:

- `get<TResponse>(url, config)` - GET requests
- `post<TRequest, TResponse>(url, data, config)` - POST requests
- `put<TRequest, TResponse>(url, data, config)` - PUT requests
- `patch<TRequest, TResponse>(url, data, config)` - PATCH requests
- `delete<TResponse>(url, config)` - DELETE requests

All methods are:
- **Type-safe**: Use TypeScript generics for request/response types
- **Consistent**: Share the same error handling and interceptors
- **Extensible**: Can be extended by domain-specific services

### 2. API Client (`client.ts`)

The `apiClient` is an Axios instance with:
- **Automatic tracing**: Adds `X-Trace-Id` and `X-Request-Id` headers
- **Error handling**: Standardized error logging and formatting
- **Response enrichment**: Attaches tracing headers to response data
- **Development logging**: Console logs in development mode

### 3. Domain Services (`services/`)

Domain-specific services extend `BaseApiService` and provide:
- **Business logic**: Domain-specific methods (e.g., `createOrder`, `getOrder`)
- **Type safety**: Strongly typed request/response interfaces
- **Mock support**: Can switch between mock and real API
- **Singleton instances**: Pre-configured instances ready to use

## Usage

### Basic Usage

```typescript
import { ordersApi } from '@/api/services';

// Create an order
const response = await ordersApi.createOrder({
  order_unique_key: 'ouk_123',
  instrument: 'NSE:RELIANCE',
  side: OrderSide.BUY,
  total_quantity: 100,
  split_config: {
    num_splits: 5,
    duration_minutes: 60,
    randomize: true,
  },
});
```

### With React Query

```typescript
import { useMutation } from '@tanstack/react-query';
import { ordersApi } from '@/api/services';

const createOrderMutation = useMutation({
  mutationFn: (request: CreateOrderRequest) => ordersApi.createOrder(request),
  onSuccess: (data) => {
    console.log('Order created:', data.order_id);
  },
});
```

### Creating a New Service

1. Create a new service file in `src/api/services/`:

```typescript
// src/api/services/users.ts
import { BaseApiService } from '../base';
import type { User, CreateUserRequest } from '@/types/api';

export class UsersApiService extends BaseApiService {
  async getUser(userId: string): Promise<User> {
    return this.get<User>(`/api/users/${userId}`);
  }

  async createUser(request: CreateUserRequest): Promise<User> {
    return this.post<CreateUserRequest, User>('/api/users', request);
  }

  async updateUser(userId: string, request: Partial<User>): Promise<User> {
    return this.patch<Partial<User>, User>(`/api/users/${userId}`, request);
  }

  async deleteUser(userId: string): Promise<void> {
    return this.delete<void>(`/api/users/${userId}`);
  }
}

export const usersApi = new UsersApiService();
```

2. Export from `src/api/services/index.ts`:

```typescript
export { UsersApiService, usersApi } from './users';
```

3. Use in your components:

```typescript
import { usersApi } from '@/api/services';

const user = await usersApi.getUser('123');
```

## Benefits

### 1. **Type Safety**
All API calls are fully typed with TypeScript generics, catching errors at compile time.

### 2. **Consistency**
All API calls share the same error handling, tracing, and logging logic.

### 3. **Extensibility**
Easy to add new endpoints or services by extending `BaseApiService`.

### 4. **Testability**
Services can be easily mocked or stubbed for testing.

### 5. **Maintainability**
Clear separation of concerns between client configuration, base methods, and domain logic.

### 6. **Mock Support**
Built-in support for switching between mock and real APIs for development.

## Configuration

The API layer respects the following environment variables:

- `VITE_API_BASE_URL` - Backend API base URL (default: `http://localhost:8000`)
- `VITE_ENABLE_MOCK_API` - Enable mock API instead of real API (default: `true`)

## Error Handling

All API errors follow the standard error format:

```typescript
interface ApiError {
  error: {
    code: string;
    message: string;
    details: Record<string, any>;
  };
  _tracing?: {
    trace_id?: string;
    request_id?: string;
  };
}
```

Errors can be caught and handled using try/catch or React Query's error handling.

