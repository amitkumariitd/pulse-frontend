# Pulse Frontend - Project Context

## Project Overview
This is the frontend application for the Pulse trading platform, a sophisticated order execution system that enables traders to split large orders into smaller slices executed over time.

## Technology Stack
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **UI Library**: Material-UI (MUI)
- **HTTP Client**: Axios
- **State Management**: React Query (@tanstack/react-query)
- **Styling**: CSS Modules + MUI theming

## Project Structure
```
pulse-frontend/
├── [pulse-contracts repo]  # Separate working directory - API contracts (separate repo)
│   ├── service-groups/     # Service API definitions
│   ├── schemas/            # Shared schemas and types
│   ├── standards/          # Implementation standards
│   └── product/            # Product documentation
├── src/
│   ├── api/                # API client code
│   │   ├── mock/           # Mock API implementations
│   │   └── client.ts       # Real API client
│   ├── components/         # Reusable UI components
│   ├── types/              # TypeScript type definitions
│   ├── assets/             # Static assets
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── public/                 # Public static files
└── .augment/               # Augment AI configuration
    ├── rules.md            # Development rules
    └── context.md          # This file
```

## Key Directories

### `pulse-contracts` (Separate Working Directory)
- **DO NOT EDIT from pulse-frontend** - This is a separate repository
- Contains all API contracts, schemas, standards, and product documentation
- Source of truth for all API endpoints, request/response formats, and error codes
- **Frontend Contract**: `service-groups/pulse-frontend/services/pulse-web/contract.md`
- **Backend API**: `service-groups/pulse-backend/services/gapi-api/api.md`
- **Standards**: `standards/` (tracing, logging, testing, config, context)
- Claude Code supports multiple working directories - pulse-contracts is available alongside pulse-frontend

### `src/api/`
- API client implementations
- `mock/` - Mock API responses for development
- Start with mocks, then implement real API calls

### `src/types/`
- TypeScript type definitions
- Should mirror contract schemas exactly
- Import and use these types throughout the application

### `src/components/`
- Reusable UI components
- Keep components small and focused
- Use MUI components as base

## Contract Data Types & Enums

### OrderSide
```typescript
type OrderSide = 'BUY' | 'SELL';
```

### OrderQueueStatus
```typescript
type OrderQueueStatus = 'PENDING' | 'IN_PROGRESS' | 'DONE' | 'SKIPPED';
```

### OrderSliceStage
```typescript
type OrderSliceStage = 'SCHEDULED' | 'IN_PROGRESS' | 'PROCESSED';
```

### SplitConfig
```typescript
interface SplitConfig {
  num_splits: number;      // Min: 2, Max: 100
  duration_minutes: number; // Min: 1, Max: 1440 (24 hours)
  randomize?: boolean;      // Default: true
}
```

### Instrument Format
- Format: `EXCHANGE:SYMBOL`
- Supported exchanges: `NSE`, `BSE`
- Examples: `NSE:RELIANCE`, `BSE:INFY`

## Development Approach

### 1. Contract-First Development
- **Always check contracts before coding** (in pulse-contracts repo)
- Frontend contract: `service-groups/pulse-frontend/services/pulse-web/contract.md`
- Backend API contract: `service-groups/pulse-backend/services/gapi-api/api.md`
- Never invent API endpoints or fields
- Match request/response types exactly
- Follow all standards from `standards/` directory

### 2. Mock-First UI Development
- Build UI with mock APIs first (`src/api/mock/*`)
- Get UI working and approved
- Then swap to real API calls
- This allows parallel frontend/backend development

### 3. Type Safety
- Define types in `src/types/` based on contracts
- Use TypeScript strictly - no `any` types
- Validate API responses match expected types

### 4. Error Handling
- All API errors follow contract error format
- Display user-friendly messages based on error codes
- Show tracing IDs for debugging (from response headers)

## API Integration Pattern

### Example: Creating an Order
```typescript
// 1. Define types (from contracts)
interface CreateOrderRequest {
  order_unique_key: string;
  instrument: string;
  side: 'BUY' | 'SELL';
  total_quantity: number;
  split_config: SplitConfig;
}

interface CreateOrderResponse {
  order_id: string;
  order_unique_key: string;
}

// 2. Mock implementation (src/api/mock/orders.ts)
export const mockCreateOrder = async (req: CreateOrderRequest): Promise<CreateOrderResponse> => {
  return {
    order_id: 'ord_mock123',
    order_unique_key: req.order_unique_key
  };
};

// 3. Real implementation (src/api/orders.ts)
export const createOrder = async (req: CreateOrderRequest): Promise<CreateOrderResponse> => {
  const response = await apiClient.post('/api/orders', req);
  return response.data;
};

// 4. Use in component
const { mutate: createOrder } = useMutation({
  mutationFn: mockCreateOrder, // or createOrder for real API
  onSuccess: (data) => {
    console.log('Order created:', data.order_id);
  },
  onError: (error) => {
    // Handle error using contract error format
  }
});
```

## Common Patterns

### Form Validation
- Validate against contract constraints
- Example: `num_splits` must be 2-100
- Example: `duration_minutes` must be 1-1440
- Show validation errors before API call

### Loading States
- Disable submit buttons during API calls
- Show loading spinners
- Prevent duplicate submissions

### Error Display
- Parse contract error format
- Map error codes to user-friendly messages
- Show tracing IDs for support

## Environment Configuration
- API base URL should be configurable
- Use environment variables for different environments
- Default to mock APIs in development

## Testing Strategy
- Test UI components with mock APIs
- Test API client with contract examples
- Validate request/response types match contracts
- Test error handling for all contract error codes

## IDE Setup (PyCharm)
- TypeScript support enabled
- ESLint integration
- Prettier for code formatting
- React/JSX support

## Common Commands
```bash
# Development
npm run dev          # Start dev server (http://localhost:5173)
npm run build        # Build for production
npm run preview      # Preview production build

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking (if configured)
```

## Important Notes

### Contract Updates
- Contracts are in a separate pulse-contracts repository
- Claude Code has access to pulse-contracts as a working directory
- If contracts change, update types and API calls accordingly
- Never modify contracts from frontend repo - only from pulse-contracts

### API Versioning
- Currently using v1 APIs
- All endpoints under `/api/*` for public APIs
- Internal endpoints under `/internal/*` (not used by frontend)

### Authentication
- Use JWT Bearer tokens
- Include in `Authorization: Bearer <token>` header
- Handle 401 Unauthorized errors

### Tracing
- Include `X-Request-Id` and `X-Trace-Id` in requests (optional)
- Backend will auto-generate if not provided
- Capture from response headers for debugging
- Display in error messages for support

## Product Context
- **Target Users**: Retail traders, algo traders, small funds
- **Core Value**: Reduce market impact by splitting large orders
- **Key Feature**: Time-weighted order execution with randomization
- **Supported Exchanges**: NSE, BSE
- **Broker Integration**: Zerodha

See pulse-contracts repo (`product/overview.md`) for complete product vision.

