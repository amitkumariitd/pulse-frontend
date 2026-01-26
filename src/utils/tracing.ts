/**
 * Tracing utilities from contracts/standards/tracing/README.md
 * 
 * ID Format:
 * - trace_id: t + Unix timestamp (10 digits) + 12 hex chars
 * - request_id: r + Unix timestamp (10 digits) + 12 hex chars
 */

/**
 * Generate a trace ID
 * Format: t{timestamp}{12-hex-chars}
 * Example: t1735228800a1b2c3d4e5f6
 */
export function generateTraceId(): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const randomHex = generateRandomHex(12);
  return `t${timestamp}${randomHex}`;
}

/**
 * Generate a request ID
 * Format: r{timestamp}{12-hex-chars}
 * Example: r1735228800f6e5d4c3b2a1
 */
export function generateRequestId(): string {
  const timestamp = Math.floor(Date.now() / 1000);
  const randomHex = generateRandomHex(12);
  return `r${timestamp}${randomHex}`;
}

/**
 * Generate random hexadecimal string
 * @param length Number of hex characters to generate
 */
function generateRandomHex(length: number): string {
  const bytes = new Uint8Array(Math.ceil(length / 2));
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length);
}

/**
 * Validate trace ID format
 * Pattern: ^t\d{10}[0-9a-f]{12}$
 */
export function isValidTraceId(traceId: string): boolean {
  const pattern = /^t\d{10}[0-9a-f]{12}$/;
  return pattern.test(traceId);
}

/**
 * Validate request ID format
 * Pattern: ^r\d{10}[0-9a-f]{12}$
 */
export function isValidRequestId(requestId: string): boolean {
  const pattern = /^r\d{10}[0-9a-f]{12}$/;
  return pattern.test(requestId);
}

/**
 * Extract timestamp from trace ID or request ID
 * @param id Trace ID or Request ID
 * @returns Unix timestamp in seconds, or null if invalid
 */
export function extractTimestamp(id: string): number | null {
  if (id.length < 11) return null;
  
  const timestampStr = id.slice(1, 11);
  const timestamp = parseInt(timestampStr, 10);
  
  if (isNaN(timestamp)) return null;
  return timestamp;
}

/**
 * Generate a source string
 * Format: SERVICE:METHOD/path
 * Example: PULSE-WEB:POST/api/orders
 *
 * @param service Service name (will be uppercased)
 * @param method HTTP method (will be uppercased)
 * @param path Request path
 * @returns Source string in standard format
 */
export function generateSource(service: string, method: string, path: string): string {
  return `${service.toUpperCase()}:${method.toUpperCase()}${path}`;
}

/**
 * Build span_source by appending current service to parent's span_source
 *
 * @param parentSpanSource Parent's span_source (from X-Span-Source header)
 * @param currentSource Current service's request_source
 * @returns New span_source showing the call chain
 */
export function buildSpanSource(parentSpanSource: string | undefined, currentSource: string): string {
  if (!parentSpanSource) {
    return currentSource;
  }
  return `${parentSpanSource}->${currentSource}`;
}

/**
 * Parse a source string into its components
 *
 * @param source Source string (e.g., "GAPI:POST/api/orders")
 * @returns Object with service, method, and path, or null if invalid
 */
export function parseSource(source: string): { service: string; method: string; path: string } | null {
  const match = source.match(/^([^:]+):([A-Z]+)(.+)$/);
  if (!match) return null;

  return {
    service: match[1],
    method: match[2],
    path: match[3],
  };
}

