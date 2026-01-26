/**
 * Environment configuration
 * From contracts/standards/config/README.md
 */

export interface AppConfig {
  /** Backend API base URL */
  apiBaseUrl: string;
  /** Environment name */
  environment: 'development' | 'staging' | 'production';
  /** Enable mock API instead of real API */
  enableMockApi: boolean;
  /** Log level */
  logLevel: 'ERROR' | 'WARN' | 'INFO' | 'DEBUG';
}

/**
 * Get application configuration from environment variables
 */
export function getConfig(): AppConfig {
  return {
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
    environment: (import.meta.env.VITE_ENVIRONMENT as AppConfig['environment']) || 'development',
    enableMockApi: import.meta.env.VITE_ENABLE_MOCK_API === 'true' || true, // Default to true for development
    logLevel: (import.meta.env.VITE_LOG_LEVEL as AppConfig['logLevel']) || 'INFO',
  };
}

export const config = getConfig();

