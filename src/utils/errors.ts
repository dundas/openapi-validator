/**
 * Error classes for the OpenAPI validator
 *
 * Provides typed error classes for different failure scenarios
 */

/**
 * Base error class for all validator errors
 */
export class ValidatorError extends Error {
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, code: string, details?: unknown) {
    super(message);
    this.name = 'ValidatorError';
    this.code = code;
    this.details = details;

    // Maintain proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Error thrown when configuration is invalid
 */
export class ConfigurationError extends ValidatorError {
  constructor(message: string, details?: unknown) {
    super(message, 'CONFIGURATION_ERROR', details);
    this.name = 'ConfigurationError';
  }
}

/**
 * Error thrown when OpenAPI spec cannot be fetched
 */
export class SpecFetchError extends ValidatorError {
  public readonly url: string;
  public readonly statusCode?: number;
  public readonly retries: number;

  constructor(
    message: string,
    url: string,
    statusCode?: number,
    retries: number = 0,
    details?: unknown
  ) {
    super(message, 'SPEC_FETCH_ERROR', details);
    this.name = 'SpecFetchError';
    this.url = url;
    this.statusCode = statusCode;
    this.retries = retries;
  }
}

/**
 * Error thrown when OpenAPI spec is invalid or cannot be parsed
 */
export class SpecParseError extends ValidatorError {
  public readonly source: string;

  constructor(message: string, source: string, details?: unknown) {
    super(message, 'SPEC_PARSE_ERROR', details);
    this.name = 'SpecParseError';
    this.source = source;
  }
}

/**
 * Error thrown when a validation rule fails to execute
 */
export class RuleExecutionError extends ValidatorError {
  public readonly ruleName: string;
  public readonly path?: string;
  public readonly method?: string;

  constructor(
    message: string,
    ruleName: string,
    path?: string,
    method?: string,
    details?: unknown
  ) {
    super(message, 'RULE_EXECUTION_ERROR', details);
    this.name = 'RuleExecutionError';
    this.ruleName = ruleName;
    this.path = path;
    this.method = method;
  }
}

/**
 * Error thrown when a validation rule is not found
 */
export class RuleNotFoundError extends ValidatorError {
  public readonly ruleName: string;

  constructor(ruleName: string) {
    super(
      `Validation rule not found: ${ruleName}`,
      'RULE_NOT_FOUND',
      { ruleName }
    );
    this.name = 'RuleNotFoundError';
    this.ruleName = ruleName;
  }
}

/**
 * Error thrown when service prefix is invalid
 */
export class InvalidServicePrefixError extends ValidatorError {
  public readonly prefix: string;
  public readonly validPrefixes: readonly string[];

  constructor(prefix: string, validPrefixes: readonly string[]) {
    super(
      `Invalid service prefix: "${prefix}". Must be one of: ${validPrefixes.join(', ')}`,
      'INVALID_SERVICE_PREFIX',
      { prefix, validPrefixes }
    );
    this.name = 'InvalidServicePrefixError';
    this.prefix = prefix;
    this.validPrefixes = validPrefixes;
  }
}

/**
 * Error thrown when file operations fail
 */
export class FileError extends ValidatorError {
  public readonly filePath: string;
  public readonly operation: 'read' | 'write' | 'parse';

  constructor(
    message: string,
    filePath: string,
    operation: 'read' | 'write' | 'parse',
    details?: unknown
  ) {
    super(message, 'FILE_ERROR', details);
    this.name = 'FileError';
    this.filePath = filePath;
    this.operation = operation;
  }
}

/**
 * Error thrown when timeout occurs
 */
export class TimeoutError extends ValidatorError {
  public readonly timeout: number;
  public readonly operation: string;

  constructor(operation: string, timeout: number) {
    super(
      `Operation timed out after ${timeout}ms: ${operation}`,
      'TIMEOUT_ERROR',
      { operation, timeout }
    );
    this.name = 'TimeoutError';
    this.operation = operation;
    this.timeout = timeout;
  }
}

/**
 * Error thrown when network request fails
 */
export class NetworkError extends ValidatorError {
  public readonly url: string;

  constructor(message: string, url: string, details?: unknown) {
    super(message, 'NETWORK_ERROR', details);
    this.name = 'NetworkError';
    this.url = url;
  }
}

/**
 * Type guard to check if error is a ValidatorError
 */
export function isValidatorError(error: unknown): error is ValidatorError {
  return error instanceof ValidatorError;
}

/**
 * Type guard to check if error is a ConfigurationError
 */
export function isConfigurationError(error: unknown): error is ConfigurationError {
  return error instanceof ConfigurationError;
}

/**
 * Type guard to check if error is a SpecFetchError
 */
export function isSpecFetchError(error: unknown): error is SpecFetchError {
  return error instanceof SpecFetchError;
}

/**
 * Type guard to check if error is a SpecParseError
 */
export function isSpecParseError(error: unknown): error is SpecParseError {
  return error instanceof SpecParseError;
}

/**
 * Type guard to check if error is a RuleExecutionError
 */
export function isRuleExecutionError(error: unknown): error is RuleExecutionError {
  return error instanceof RuleExecutionError;
}

/**
 * Type guard to check if error is retryable
 * Network errors and timeouts are generally retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (isSpecFetchError(error)) {
    // Retry on network errors and 5xx server errors
    return !error.statusCode || error.statusCode >= 500;
  }
  if (error instanceof NetworkError || error instanceof TimeoutError) {
    return true;
  }
  return false;
}

/**
 * Format error for display
 * Returns a user-friendly error message with details
 */
export function formatError(error: unknown): string {
  if (isValidatorError(error)) {
    let message = `[${error.code}] ${error.message}`;

    if (isSpecFetchError(error)) {
      message += `\nURL: ${error.url}`;
      if (error.statusCode) {
        message += `\nStatus Code: ${error.statusCode}`;
      }
      if (error.retries > 0) {
        message += `\nRetries: ${error.retries}`;
      }
    } else if (isSpecParseError(error)) {
      message += `\nSource: ${error.source}`;
    } else if (isRuleExecutionError(error)) {
      message += `\nRule: ${error.ruleName}`;
      if (error.path) {
        message += `\nPath: ${error.path}`;
      }
      if (error.method) {
        message += `\nMethod: ${error.method}`;
      }
    } else if (error instanceof FileError) {
      message += `\nFile: ${error.filePath}`;
      message += `\nOperation: ${error.operation}`;
    } else if (error instanceof TimeoutError) {
      message += `\nOperation: ${error.operation}`;
      message += `\nTimeout: ${error.timeout}ms`;
    }

    if (error.details) {
      message += `\nDetails: ${JSON.stringify(error.details, null, 2)}`;
    }

    return message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

/**
 * Create error from HTTP response
 * Useful for creating typed errors from API responses
 */
export function createErrorFromResponse(
  url: string,
  statusCode: number,
  statusText: string,
  retries: number = 0
): SpecFetchError {
  let message = `Failed to fetch OpenAPI spec from ${url}`;

  if (statusCode === 404) {
    message = `OpenAPI spec not found at ${url}. Ensure the service exposes /api/openapi.json endpoint.`;
  } else if (statusCode === 403) {
    message = `Access forbidden to ${url}. Check authentication and permissions.`;
  } else if (statusCode === 401) {
    message = `Unauthorized access to ${url}. Authentication required.`;
  } else if (statusCode >= 500) {
    message = `Server error (${statusCode}) while fetching ${url}. ${statusText}`;
  } else if (statusCode >= 400) {
    message = `Client error (${statusCode}) while fetching ${url}. ${statusText}`;
  }

  return new SpecFetchError(message, url, statusCode, retries);
}
