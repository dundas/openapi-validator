/**
 * OpenAPI specification parser
 *
 * Handles fetching and parsing OpenAPI specs from URLs or files
 */

import * as fs from 'fs/promises';
import * as yaml from 'js-yaml';
import { OpenAPIV3 } from 'openapi-types';
import { FetchOptions } from '../types/config';
import {
  SpecFetchError,
  SpecParseError,
  FileError,
  TimeoutError,
  NetworkError,
  createErrorFromResponse,
} from './errors';
import { assertOpenAPIDocument } from './type-guards';
import { DEFAULT_CONFIG } from '../constants';

/**
 * Fetch OpenAPI spec from a URL with retries
 *
 * @param url - URL to fetch the spec from
 * @param options - Fetch options (timeout, retries, headers)
 * @returns Parsed OpenAPI document
 * @throws SpecFetchError if fetch fails after retries
 */
export async function fetchSpec(
  url: string,
  options: FetchOptions = {}
): Promise<OpenAPIV3.Document> {
  const {
    timeout = DEFAULT_CONFIG.FETCH_TIMEOUT,
    retries = DEFAULT_CONFIG.FETCH_RETRIES,
    headers = {},
    followRedirects = true,
  } = options;

  let lastError: Error | undefined;
  let attempt = 0;

  while (attempt <= retries) {
    try {
      const response = await fetchWithTimeout(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json, application/yaml, text/yaml',
          ...headers,
        },
        redirect: followRedirects ? 'follow' : 'manual',
      }, timeout);

      if (!response.ok) {
        throw createErrorFromResponse(url, response.status, response.statusText, attempt);
      }

      const contentType = response.headers.get('content-type') || '';
      const text = await response.text();

      return parseSpec(text, url, contentType);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

      // Don't retry on parse errors or client errors (4xx)
      if (error instanceof SpecParseError) {
        throw error;
      }

      if (error instanceof SpecFetchError && error.statusCode && error.statusCode < 500) {
        throw error;
      }

      // If we have retries left, wait and try again
      if (attempt < retries) {
        const delay = calculateBackoff(attempt);
        await sleep(delay);
        attempt++;
        continue;
      }

      // Out of retries
      throw lastError;
    }
  }

  throw new SpecFetchError(
    `Failed to fetch OpenAPI spec after ${retries} retries`,
    url,
    undefined,
    retries,
    lastError
  );
}

/**
 * Load OpenAPI spec from a file
 *
 * @param filePath - Path to the spec file (JSON or YAML)
 * @returns Parsed OpenAPI document
 * @throws FileError if file cannot be read
 * @throws SpecParseError if file cannot be parsed
 */
export async function loadSpecFromFile(filePath: string): Promise<OpenAPIV3.Document> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return parseSpec(content, filePath, getContentTypeFromExtension(filePath));
  } catch (error) {
    if (error instanceof SpecParseError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    throw new FileError(
      `Failed to read spec file: ${message}`,
      filePath,
      'read',
      error
    );
  }
}

/**
 * Parse OpenAPI spec from text content
 *
 * @param content - Raw spec content (JSON or YAML)
 * @param source - Source identifier (URL or file path)
 * @param contentType - Content type hint
 * @returns Parsed OpenAPI document
 * @throws SpecParseError if parsing fails
 */
export function parseSpec(
  content: string,
  source: string,
  contentType: string = ''
): OpenAPIV3.Document {
  let parsed: unknown;

  try {
    // Try to determine format from content type or content
    const isYaml = contentType.includes('yaml') ||
                   contentType.includes('yml') ||
                   source.endsWith('.yaml') ||
                   source.endsWith('.yml') ||
                   content.trim().startsWith('openapi:');

    if (isYaml) {
      parsed = yaml.load(content);
    } else {
      parsed = JSON.parse(content);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SpecParseError(
      `Failed to parse OpenAPI spec: ${message}`,
      source,
      error
    );
  }

  // Validate the parsed content
  try {
    assertOpenAPIDocument(parsed);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new SpecParseError(
      `Invalid OpenAPI document: ${message}`,
      source,
      error
    );
  }

  return parsed;
}

/**
 * Fetch with timeout support
 *
 * @param url - URL to fetch
 * @param init - Fetch options
 * @param timeout - Timeout in milliseconds
 * @returns Fetch response
 * @throws TimeoutError if timeout is reached
 * @throws NetworkError if network error occurs
 */
async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeout: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    return response;
  } catch (error) {
    if ((error as Error).name === 'AbortError') {
      throw new TimeoutError(`Fetching ${url}`, timeout);
    }
    throw new NetworkError(
      `Network error fetching ${url}: ${error instanceof Error ? error.message : String(error)}`,
      url,
      error
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Calculate exponential backoff delay
 *
 * @param attempt - Current attempt number (0-based)
 * @returns Delay in milliseconds
 */
function calculateBackoff(attempt: number): number {
  // Exponential backoff: 1s, 2s, 4s, 8s, etc.
  const baseDelay = DEFAULT_CONFIG.RETRY_DELAY;
  const exponentialDelay = baseDelay * Math.pow(2, attempt);
  // Add jitter to avoid thundering herd
  const jitter = Math.random() * 1000;
  return exponentialDelay + jitter;
}

/**
 * Sleep for specified milliseconds
 *
 * @param ms - Milliseconds to sleep
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get content type from file extension
 *
 * @param filePath - File path
 * @returns Content type string
 */
function getContentTypeFromExtension(filePath: string): string {
  if (filePath.endsWith('.yaml') || filePath.endsWith('.yml')) {
    return 'application/yaml';
  }
  if (filePath.endsWith('.json')) {
    return 'application/json';
  }
  return '';
}

/**
 * Extract all operations from an OpenAPI document
 *
 * @param spec - OpenAPI document
 * @returns Array of operations with their paths and methods
 */
export function extractOperations(
  spec: OpenAPIV3.Document
): Array<{
  path: string;
  method: string;
  operation: OpenAPIV3.OperationObject;
}> {
  const operations: Array<{
    path: string;
    method: string;
    operation: OpenAPIV3.OperationObject;
  }> = [];

  for (const [path, pathItem] of Object.entries(spec.paths)) {
    if (!pathItem) continue;

    // Type assertion needed because OpenAPI types use union types
    const pathObj = pathItem as OpenAPIV3.PathItemObject;

    // Check all HTTP methods
    const methods = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'trace'] as const;

    for (const method of methods) {
      const operation = pathObj[method];
      if (operation && typeof operation === 'object' && 'responses' in operation) {
        operations.push({
          path,
          method,
          operation: operation as OpenAPIV3.OperationObject,
        });
      }
    }
  }

  return operations;
}

/**
 * Get operation by path and method
 *
 * @param spec - OpenAPI document
 * @param path - API path
 * @param method - HTTP method
 * @returns Operation object or undefined if not found
 */
export function getOperation(
  spec: OpenAPIV3.Document,
  path: string,
  method: string
): OpenAPIV3.OperationObject | undefined {
  const pathItem = spec.paths[path];
  if (!pathItem) return undefined;

  const pathObj = pathItem as OpenAPIV3.PathItemObject;
  const operation = pathObj[method as keyof OpenAPIV3.PathItemObject];

  if (operation && typeof operation === 'object' && 'responses' in operation) {
    return operation as OpenAPIV3.OperationObject;
  }

  return undefined;
}

/**
 * Get all operationIds from an OpenAPI document
 *
 * @param spec - OpenAPI document
 * @returns Set of all operationIds
 */
export function getAllOperationIds(spec: OpenAPIV3.Document): Set<string> {
  const operationIds = new Set<string>();

  for (const operation of extractOperations(spec)) {
    if (operation.operation.operationId) {
      operationIds.add(operation.operation.operationId);
    }
  }

  return operationIds;
}
