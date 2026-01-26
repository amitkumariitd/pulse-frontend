/**
 * Base API service layer
 * Provides generic HTTP methods with type safety and error handling
 */

import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { apiClient, type UserActionContext } from './client';

/**
 * Configuration for API requests
 */
export interface ApiRequestConfig extends Omit<AxiosRequestConfig, 'url' | 'method' | 'data'> {
  /** Custom headers to add to the request */
  headers?: Record<string, string>;
  /** Query parameters */
  params?: Record<string, any>;
  /**
   * User action context to pass to backend
   * This helps backend understand which UI action triggered the API call
   */
  userActionContext?: UserActionContext;
}

/**
 * Base API service class
 * Provides typed HTTP methods for making API calls
 */
export class BaseApiService {
  protected client: AxiosInstance;

  constructor(client: AxiosInstance = apiClient) {
    this.client = client;
  }

  /**
   * Make a GET request
   * @param url - The endpoint URL
   * @param config - Optional request configuration
   * @returns Promise with typed response data
   */
  protected async get<TResponse>(
      url: string,
      config?: ApiRequestConfig
  ): Promise<TResponse> {
    const response: AxiosResponse<TResponse> = await this.client.get(url, config);
    return response.data;
  }

  /**
   * Make a POST request
   * @param url - The endpoint URL
   * @param data - Request body data
   * @param config - Optional request configuration
   * @returns Promise with typed response data
   */
  protected async post<TRequest, TResponse>(
    url: string,
    data: TRequest,
    config?: ApiRequestConfig
  ): Promise<TResponse> {
    const response: AxiosResponse<TResponse> = await this.client.post(url, data, config);
    return response.data;
  }

  /**
   * Make a PUT request
   * @param url - The endpoint URL
   * @param data - Request body data
   * @param config - Optional request configuration
   * @returns Promise with typed response data
   */
  protected async put<TRequest, TResponse>(
    url: string,
    data: TRequest,
    config?: ApiRequestConfig
  ): Promise<TResponse> {
    const response: AxiosResponse<TResponse> = await this.client.put(url, data, config);
    return response.data;
  }

  /**
   * Make a PATCH request
   * @param url - The endpoint URL
   * @param data - Request body data
   * @param config - Optional request configuration
   * @returns Promise with typed response data
   */
  protected async patch<TRequest, TResponse>(
    url: string,
    data: TRequest,
    config?: ApiRequestConfig
  ): Promise<TResponse> {
    const response: AxiosResponse<TResponse> = await this.client.patch(url, data, config);
    return response.data;
  }

  /**
   * Make a DELETE request
   * @param url - The endpoint URL
   * @param config - Optional request configuration
   * @returns Promise with typed response data
   */
  protected async delete<TResponse>(
    url: string,
    config?: ApiRequestConfig
  ): Promise<TResponse> {
    const response: AxiosResponse<TResponse> = await this.client.delete(url, config);
    return response.data;
  }
}

/**
 * Create a new API service instance
 * Useful for creating service-specific instances with custom configuration
 */
export function createApiService(client?: AxiosInstance): BaseApiService {
  return new BaseApiService(client);
}

