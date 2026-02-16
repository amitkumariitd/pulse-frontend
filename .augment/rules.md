# Pulse Frontend Development Rules

## Contract-First Development

### API Contracts (CRITICAL)
1. **ALL APIs MUST be defined in pulse-contracts repo (separate working directory) before implementation**
2. **DO NOT invent endpoints, fields, or error formats**
3. **Reference `service-groups/pulse-backend/services/gapi-api/` for all API endpoints**
4. **Use shared schemas from `schemas/common.yaml` and `schemas/common.md`**
5. **OpenAPI spec (`openapi.yaml`) is the source of truth - markdown is for readability**

### Contract References (in pulse-contracts repo)
- **Frontend Contract**: `service-groups/pulse-frontend/services/pulse-web/contract.md`
- **GAPI API (Backend)**: `service-groups/pulse-backend/services/gapi-api/api.md`
- **Pulse API (Backend)**: `service-groups/pulse-backend/services/pulse-api/api.md`
- **Common Schemas**: `schemas/common.md` and `schemas/common.yaml`

### Error Handling
All API errors follow this structure (from pulse-contracts repo `schemas/common.md`):
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

**Standard Error Codes**:
- `INVALID_REQUEST` - Malformed request or missing fields
- `INVALID_INSTRUMENT` - Invalid instrument format
- `INVALID_QUANTITY` - Invalid quantity
- `INVALID_SPLIT_CONFIG` - Invalid split configuration
- `DUPLICATE_ORDER_UNIQUE_KEY` - Order unique key conflict
- `UNAUTHORIZED` - Missing/invalid auth token
- `INSUFFICIENT_FUNDS` - Not enough funds
- `MARKET_CLOSED` - Market closed
- `INTERNAL_ERROR` - System error
- `DATABASE_ERROR` - Database error
- `BROKER_ERROR` - Broker API error

## Standards Compliance (MANDATORY)

### Tracing (pulse-contracts repo `standards/tracing/`)
**Request Headers:**
- `X-Request-Id: <request_id>` - Auto-generated if not provided
- `X-Trace-Id: <trace_id>` - Auto-generated if not provided

**Response Headers:**
- Capture `X-Request-Id` and `X-Trace-Id` from all responses
- Display in error messages for debugging

**ID Formats:**
- `trace_id`: `t` + Unix timestamp (10 digits) + 12 hex chars (e.g., `t1735228800a1b2c3d4e5f6`)
- `request_id`: `r` + Unix timestamp (10 digits) + 12 hex chars (e.g., `r1735228800f6e5d4c3b2a1`)

**Implementation:**
- Use axios interceptors to auto-generate IDs
- Include tracing context in all logs
- Never include tracing info in error response body (headers only)

### Logging (pulse-contracts repo `standards/logging/`)
- Use structured logging for client-side errors
- Include tracing information in all logs
- Log API errors with request/response details
- Use consistent log levels: ERROR, WARN, INFO, DEBUG

### Testing (pulse-contracts repo `standards/testing/`)
- Unit tests for components
- Integration tests for API client
- Mock API responses using contract examples
- Validate request/response types match contracts
- Test error handling for all contract error codes

### Configuration (pulse-contracts repo `standards/config/`)
- Environment-based configuration
- API base URL configurable via environment variables
- Separate dev/staging/production configs
- Never hardcode environment-specific values

### Context Propagation (pulse-contracts repo `standards/context/`)
- Maintain request context across API calls
- Propagate tracing headers consistently
- Include context in error reporting

### Analytics (pulse-contracts repo `standards/analytics/`)
- Use provider-agnostic `IAnalyticsService` interface
- All events MUST include tracing context (`trace_id`, `request_id`, `session_id`)
- Track user behavior: `order_placed`, `button_click`, `form_submit`, etc.
- Correlate analytics events with API calls via `trace_id`
- Implementation: `src/services/analytics/`

### User Actions (pulse-contracts repo `standards/user-actions/`)
- Pass UI action context to backend via HTTP headers
- Headers: `X-User-Action`, `X-User-Component`, `X-User-Page`, `X-User-Metadata`
- Standard actions: `place_order`, `retry_order`, `cancel_order`, etc.
- Enables backend to log which UI action triggered the request
- Implementation: `src/hooks/useActionContext.ts`

## Frontend Development Guidelines

### Component Structure
- Prefer small, focused components
- Extract reusable UI into `src/components`
- Keep business logic separate from UI components

### API Integration
1. **Start with mock APIs** in `src/api/mock/*`
2. **Implement real API calls** after UI is working
3. **Use TypeScript types** from `src/types` for all API requests/responses
4. **Always match contract schemas** - do not invent fields

### Form Validation
- Basic validation for all forms
- Disable submit button during loading
- Show clear error messages using contract error codes
- Validate against contract constraints (e.g., num_splits: 2-100)

### Type Safety
- Define request/response types in `src/types`
- Use contract schemas as source of truth
- Never use `any` - always type API responses

## Product Context

### Vision
Build a trading platform for sophisticated order execution strategies:
- Split large orders into smaller slices
- Execute over time to minimize market impact
- Randomize execution to avoid detection
- Support multiple brokers and exchanges

### Core Features (v1)
- **Split Orders**: Split large orders into N slices over time
- **Order Slice Execution**: Scheduled execution with broker integration
- **Exchanges**: NSE and BSE support
- **Broker**: Zerodha integration

See pulse-contracts repo (`product/overview.md`) for full product context.

## Development Workflow

1. **Check contracts first** - Review API contracts before implementing
2. **Build UI with mocks** - Use mock APIs in `src/api/mock/*`
3. **Implement real APIs** - Swap to real API calls after UI works
4. **Type everything** - Use TypeScript types from contracts
5. **Test thoroughly** - Verify with `npm` commands

## Verification
After implementation, verify with:
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Check code quality
- Manual testing in browser

## References

### Contracts (pulse-contracts repo - separate working directory)
- **Frontend Contract**: `service-groups/pulse-frontend/services/pulse-web/contract.md`
- **Backend API**: `service-groups/pulse-backend/services/gapi-api/api.md`
- **Common Schemas**: `schemas/common.md` and `schemas/common.yaml`
- **Product Overview**: `product/overview.md`

### Standards (pulse-contracts repo)
- **Tracing**: `standards/tracing/README.md`
- **Analytics**: `standards/analytics/README.md`
- **User Actions**: `standards/user-actions/README.md`
- **Logging**: `standards/logging/README.md`
- **Testing**: `standards/testing/README.md`
- **Configuration**: `standards/config/README.md`
- **Context**: `standards/context/README.md`

### Frontend Implementation
- **TypeScript Types**: `src/types/contracts/` - TypeScript implementation of standards
  - `tracing.ts` - Implements `contracts/standards/tracing/README.md`
  - `analytics.ts` - Implements `contracts/standards/analytics/README.md`
  - `user-actions.ts` - Implements `contracts/standards/user-actions/README.md`
- **Analytics Service**: `src/services/analytics/` - Pluggable analytics providers
- **Tracing Context**: `src/utils/tracingContext.ts` - Distributed tracing manager
- **Documentation**: `docs/FRONTEND_TRACING_AND_ANALYTICS.md` - Complete guide

