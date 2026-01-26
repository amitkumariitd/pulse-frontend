/**
 * API module index
 * Central export point for API client and services
 */

// Core client
export { apiClient, extractTracingHeaders } from './client';

// Base service
export { BaseApiService, createApiService } from './base';
export type { ApiRequestConfig } from './base';

// Services
export { ordersApi, OrdersApiService, healthApi, HealthApiService } from './services';

