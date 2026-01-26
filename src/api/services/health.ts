/**
 * Health check API service
 * Example of a simple service extending BaseApiService
 */

import { BaseApiService } from '../base';
import type { HealthResponse } from '../../types/api';

/**
 * Health API service
 * Provides health check endpoints
 */
export class HealthApiService extends BaseApiService {
  /**
   * Check API health
   * GET /health
   * 
   * @returns Promise with health status
   */
  async checkHealth(): Promise<HealthResponse> {
    return this.get<HealthResponse>('/health');
  }
}

/**
 * Singleton instance of the health API service
 */
export const healthApi = new HealthApiService();

