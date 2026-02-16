# Pulse Frontend - AI Assistant Guide

## Project Identity

**Frontend application** for the Pulse trading platform. Built with React + TypeScript, providing a modern web interface for:
- Placing and managing split orders
- Monitoring active order execution
- Viewing historical order data
- Tracking profit & loss

## Tech Stack Quick Reference

- **Framework**: React 19.2.0 + TypeScript 5.9.3 (strict mode)
- **Build**: Vite 7.2.4 with Hot Module Replacement
- **UI**: Material-UI (MUI) v7 + Tailwind CSS v4 + Emotion
- **Routing**: React Router DOM v7
- **State**: TanStack React Query v5 + Context API
- **HTTP**: Axios v1.13.2 with distributed tracing
- **Testing**: Vitest v4 + React Testing Library

## Project Structure

```
src/
├── api/              # API services and HTTP client
│   ├── base.ts       # BaseApiService with generic methods
│   ├── client.ts     # Axios client with tracing interceptors
│   └── services/     # Domain services (orders, health)
├── components/       # React components
│   ├── layout/       # AppLayout, Header, Sidebar, PageContainer
│   ├── orders/       # ActiveOrdersTable, OrderStatusChip, etc.
│   └── OrderForm/    # Order placement form
├── pages/            # Page components (PlaceOrderPage, etc.)
├── hooks/            # Custom React hooks (useActionContext, etc.)
├── utils/            # Utility functions (tracing, validation)
├── types/            # TypeScript types
│   ├── api.ts        # API request/response types
│   ├── enums.ts      # Order enums
│   ├── errors.ts     # Error types and messages
│   └── contracts/    # Contract-based types from pulse-contracts
├── config/           # Environment configuration
└── test/             # Test utilities and setup
```

## API Service Layer

### Architecture
- **BaseApiService**: Generic service class with typed HTTP methods (get, post, put, patch, delete)
- **Domain Services**: Extend BaseApiService (e.g., OrdersApiService, HealthApiService)
- **Singleton Pattern**: Services exported as singletons (`ordersApi`, `healthApi`)
- **Automatic Tracing**: Axios interceptors inject tracing headers
- **Mock API**: Configurable via `VITE_ENABLE_MOCK_API`

### Adding a New Service
1. Create service class extending `BaseApiService<TRequest, TResponse>`
2. Define typed request/response interfaces in `src/types/api.ts`
3. Export singleton instance
4. Use in components via React Query

**Example**: See [OrdersApiService](src/api/services/orders.ts)

## Naming Conventions

### Components
- **PascalCase**: `OrderForm`, `ActiveOrdersTable`, `ErrorDisplay`
- **Files match component name**: `OrderForm.tsx`
- **Test files**: `OrderForm.test.tsx`

### Functions & Variables
- **camelCase**: `createOrder`, `validateOrderRequest`, `generateTraceId`
- **Async functions**: Action verb prefix (`fetchOrders`, `submitForm`, `loadData`)

### Constants & Enums
- **UPPER_SNAKE_CASE**: `ERROR_MESSAGES`, `API_BASE_URL`
- **Enum values**: `OrderQueueStatus.PENDING`, `OrderSide.BUY`, `OrderSide.SELL`

### Directories
- **Single word or camelCase**: `orders/`, `layout/`, `components/`
- **kebab-case** for multi-word folders (if needed): `order-history/`

## TypeScript Patterns

### Strict Mode Enabled
- No implicit `any`
- Null checks required
- Strict function types

### Type Organization
- **API types**: `src/types/api.ts` (CreateOrderRequest, OrderResponse, PnLData, etc.)
- **Enums**: `src/types/enums.ts` (OrderSide, OrderQueueStatus, OrderSliceStage)
- **Error types**: `src/types/errors.ts` (ApiError, ERROR_MESSAGES)
- **Contract types**: `src/types/contracts/` (tracing, user-actions, ui-events)

### Generics Usage
- **BaseApiService**: `BaseApiService<TRequest, TResponse>`
- **React Query**: `useQuery<TData, TError>`, `useMutation<TData, TError, TVariables>`
- **Custom hooks**: Return typed values

### Avoid
- `any` type (use `unknown` if truly needed, then narrow with type guards)
- Type assertions (`as`) without verification
- Non-null assertions (`!`) without null checks

## Component Patterns

### Standard Component Structure
```typescript
// 1. Imports
import { FC } from 'react';
import { Box, Button } from '@mui/material';

// 2. Type definitions
interface ComponentNameProps {
  prop: string;
  onAction?: () => void;
}

// 3. Component
export const ComponentName: FC<ComponentNameProps> = ({ prop, onAction }) => {
  // 4. Hooks (useState, useQuery, useContext, etc.)
  const [state, setState] = useState<string>('');

  // 5. Event handlers
  const handleClick = () => {
    onAction?.();
  };

  // 6. Render
  return (
    <Box>
      <Button onClick={handleClick}>{prop}</Button>
    </Box>
  );
};
```

### Component Organization
- **One component per file** (except small related sub-components)
- **Co-locate tests** with components
- **Extract complex logic** to custom hooks
- **Use React.memo** for expensive components (profile first)

## State Management

### React Query (Server State)
Use for all API data:
- **Orders**: `useQuery` with `ordersApi.listActiveOrders()`
- **P&L**: `useQuery` with `ordersApi.getPnL()`
- **Mutations**: `useMutation` with `ordersApi.createOrder()`

**Configuration**:
- Set `staleTime` based on data volatility
- Use `refetchInterval` for real-time data (e.g., active orders: 5s)
- Use `queryKey` arrays for cache invalidation
- Always handle `isLoading`, `isError`, `error` states

### Context API (App State)
Use for cross-cutting concerns:
- **Tracing Context**: `TracingContext` for trace_id/request_id
- **User Actions**: `ActionContext` for user action tracking
- Keep context minimal and focused
- Provide custom hooks (`useActionContext`, `useTracingContext`)

### Local State (Component State)
- **useState** for UI state (form inputs, modals, toggles)
- **Lift state up** when needed by sibling components
- **useReducer** for complex state logic

## Styling Guidelines

### Tailwind CSS (Primary)
Use for layouts, spacing, and responsive design:
- **Layout**: `flex`, `grid`, `flex-col`, `items-center`, `justify-between`
- **Spacing**: `p-4`, `m-2`, `gap-4`, `space-x-2`
- **Typography**: `text-lg`, `font-bold`, `text-gray-700`
- **Responsive**: `md:flex-row`, `lg:w-1/2`

### Material-UI (Components)
Use for complex UI components:
- **Components**: `Table`, `Button`, `Chip`, `Dialog`, `TextField`
- **Customize**: Use `sx` prop with theme tokens
- **Theme**: Access via `theme` object in `sx`

### Emotion (Dynamic Styling)
- Use for component-specific dynamic styles
- Avoid inline styles; use `styled` components or `sx` prop

### Layer Strategy
```css
@layer theme, base, mui, components, utilities;
```

**Reference**: See [TAILWIND_MUI_GUIDE.md](TAILWIND_MUI_GUIDE.md) for integration patterns

## Testing Standards

### Test Organization
- **Co-locate tests**: `ComponentName.test.tsx` next to `ComponentName.tsx`
- **Test utilities**: `src/test/utils.tsx` (custom render, test providers)
- **Setup**: `src/test/setup.ts` (global test configuration)

### Test Pattern (AAA)
```typescript
import { render, screen } from '@testing-library/react';
import { ComponentName } from './ComponentName';

describe('ComponentName', () => {
  it('should render with proper text', () => {
    // Arrange
    const props = { prop: 'test value' };

    // Act
    render(<ComponentName {...props} />);

    // Assert
    expect(screen.getByText('test value')).toBeInTheDocument();
  });
});
```

### What to Test
- **User interactions**: Clicks, form submissions, input changes
- **Conditional rendering**: Show/hide based on props or state
- **Error states**: Error messages, loading states
- **API integration**: Mock API calls and verify behavior

### Run Tests
```bash
npm test               # Run tests in watch mode
npm run test:ui       # Vitest UI dashboard
npm run test:coverage # Generate coverage report
```

## Error Handling

### Error Display
- **Component**: Use `ErrorDisplay` component for user-facing errors
- **Extraction**: Extract error messages via utility functions
- **Field errors**: Show validation errors per field

### Error Types
- **ApiError**: Interface for API errors with `code`, `message`, `details`
- **Validation errors**: Keyed by field name (e.g., `{ quantity: 'Must be positive' }`)
- **Network vs. Business**: Distinguish network failures from business logic errors

### Centralized Messages
```typescript
// src/types/errors.ts
export const ERROR_MESSAGES = {
  INVALID_QUANTITY: 'Quantity must be greater than 0',
  INSUFFICIENT_FUNDS: 'Insufficient funds to place order',
  // ...
};
```

## Distributed Tracing

### Automatic Header Injection
All API calls automatically include:
- `X-Trace-Id`: Global trace identifier (`t{timestamp}{random}`)
- `X-Request-Id`: Request identifier (`r{timestamp}{random}`)
- `X-Trace-Source`: Originating service call chain
- `X-Request-Source`: Current request source
- `X-Span-Source`: Service call span

### ID Generation
```typescript
import { generateTraceId, generateRequestId } from './utils/tracing';

const traceId = generateTraceId();   // t1735228800a1b2c3d4e5f6
const requestId = generateRequestId(); // r1735228800f6e5d4c3b2a1
```

### Debugging
- **TracingDebugPanel**: Shows active trace_id and request_id
- **Network Tab**: Verify header propagation in DevTools
- **Reference**: See pulse-contracts [`standards/tracing/README.md`](../pulse-contracts/standards/tracing/README.md)

## Common Tasks

### Adding a New Page
1. Create page component in `src/pages/` (e.g., `NewFeaturePage.tsx`)
2. Add route in `App.tsx`: `<Route path="/new-feature" element={<NewFeaturePage />} />`
3. Add navigation link in `Sidebar.tsx`
4. Add tests for page component (`NewFeaturePage.test.tsx`)

### Adding a New API Endpoint
1. Add method to appropriate service (or create new service extending `BaseApiService`)
2. Define request/response types in `src/types/api.ts`
3. Create React Query hook in component: `useQuery` or `useMutation`
4. Handle loading/error states in UI
5. Add tests with mocked API responses

### Adding a New Component
1. Create component file in appropriate directory
2. Define TypeScript interface for props
3. Implement component following structure pattern
4. Add tests for component behavior
5. Export from `index.ts` if in a directory

### Updating Types
1. Check if type exists in pulse-contracts repository first
2. Update `src/types/contracts/` if it's a contract type (shared with backend)
3. Update `src/types/api.ts` for frontend-specific API types
4. Ensure TypeScript strict mode checks pass (`npm run build`)

## Development Workflow

### Scripts
```bash
npm run dev          # Start dev server at http://localhost:5173
npm run build        # TypeScript check + production build
npm run lint         # Run ESLint on entire codebase
npm run preview      # Preview production build locally
npm test             # Run tests in watch mode
```

### Environment Variables
Create `.env.local` to override defaults:
```bash
VITE_API_BASE_URL=http://localhost:8000    # Backend API URL
VITE_ENABLE_MOCK_API=true                  # Enable mock API
VITE_ENVIRONMENT=development               # Environment name
VITE_LOG_LEVEL=INFO                        # Log level (ERROR/WARN/INFO/DEBUG)
```

### Configuration Files
- `vite.config.ts` - Vite build configuration
- `vitest.config.ts` - Vitest test configuration
- `tsconfig.app.json` - TypeScript config for app code
- `tsconfig.test.json` - TypeScript config for tests
- `eslint.config.js` - ESLint rules

## Code Quality Rules

### Mandatory
1. All code must **pass TypeScript strict mode** checks
2. All code must **pass ESLint** without warnings
3. All new features require **tests** (minimum: happy path + error case)
4. All API calls use **service layer** (no direct axios in components)
5. All **error states must be handled** in UI
6. **Reuse existing utilities and components** before creating new ones
7. Follow **React hooks rules** (top level, correct dependency arrays)

### Forbidden
1. Using `any` type (use `unknown` if truly needed)
2. Disabling ESLint rules without justification
3. Skipping tests (use `test.skip` temporarily with TODO)
4. Direct axios calls in components (always use service layer)
5. Inline styles (use Tailwind, MUI `sx`, or Emotion)
6. `console.log` in production code (use proper logging)
7. Hardcoded API URLs (use environment config)

### Best Practices
- Keep components **small and focused** (< 200 lines)
- Extract complex logic to **custom hooks**
- Use **React.memo** judiciously (profile first, don't premature optimize)
- Prefer **composition** over prop drilling
- Use **TypeScript inference** where possible (don't over-annotate)
- Write **descriptive names** (avoid abbreviations)

## Performance Considerations

### React Query Optimization
- Set `staleTime` based on data volatility (e.g., 5s for active orders)
- Use `refetchInterval` for real-time data
- Implement **optimistic updates** for mutations
- Use **query invalidation** strategically (don't over-invalidate)

### Component Optimization
- Use `React.memo` for expensive components (profile first)
- Memoize callbacks with `useCallback` when passed to memoized children
- Memoize computed values with `useMemo` for expensive calculations
- Avoid inline object/array creation in render

### Bundle Optimization
- Vite handles code splitting automatically
- Lazy load heavy components: `const Component = lazy(() => import('./Component'))`
- Check bundle size: `npm run build` (inspect `dist/` folder)

## Debugging Tips

### React DevTools
- Inspect component props and state
- Profile component renders (identify unnecessary re-renders)
- Track React Query cache in devtools extension

### Network Tab
- Verify API requests and responses
- Check tracing headers (X-Trace-Id, X-Request-Id, etc.)
- Inspect request/response timing

### TracingDebugPanel
- Shows active `trace_id` and `request_id`
- Useful for correlating frontend and backend logs
- Enable in development mode

### Console Logs
- Use `console.error` for errors
- Use `console.warn` for warnings
- **Remove console.logs before committing**

## Documentation References

### Internal Docs
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - API layer and tracing implementation
- [UI_IMPLEMENTATION_SUMMARY.md](UI_IMPLEMENTATION_SUMMARY.md) - UI structure and pages
- [TAILWIND_MUI_GUIDE.md](TAILWIND_MUI_GUIDE.md) - Styling integration guide
- [README.md](README.md) - Project setup and getting started

### External Standards (pulse-contracts)
- [`standards/tracing/README.md`](../pulse-contracts/standards/tracing/README.md) - Distributed tracing
- [`standards/user-actions/README.md`](../pulse-contracts/standards/user-actions/README.md) - User action tracking
- [`standards/ui-events/README.md`](../pulse-contracts/standards/ui-events/README.md) - UI event tracking
- [`service-groups/pulse-backend/services/gapi-api/api.md`](../pulse-contracts/service-groups/pulse-backend/services/gapi-api/api.md) - API contract
