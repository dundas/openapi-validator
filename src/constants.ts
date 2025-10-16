/**
 * Constants for the OpenAPI validator
 *
 * Based on OPENAPI_ENDPOINT_STANDARDIZATION.md and spec.md
 */

/**
 * Approved service prefixes for operationId validation
 * These are the official Mech platform service prefixes
 */
export const APPROVED_SERVICE_PREFIXES = [
  'queue',      // mech-queue - Task processing and job management
  'reader',     // mech-reader - Document processing and analysis
  'storage',    // mech-storage - File storage and management
  'llms',       // mech-llms - AI model integrations and completions
  'chat',       // mech-chat - Chat service with threaded conversations
  'sequences',  // mech-sequences - Workflow orchestration and automation
  'search',     // mech-search - Semantic search and vector operations
  'vault',      // mech-vault - Secrets management and secure storage
  'apps',       // mech-apps - Application authentication and API key management
  'docs',       // mech-docs - Documentation service
] as const;

/**
 * Type for approved service prefixes
 */
export type ServicePrefix = typeof APPROVED_SERVICE_PREFIXES[number];

/**
 * OpenAPI specification endpoints
 * Services should expose their OpenAPI spec at this path
 */
export const OPENAPI_SPEC_ENDPOINT = '/api/openapi.json';

/**
 * Default configuration values
 */
export const DEFAULT_CONFIG = {
  /**
   * Default timeout for fetching OpenAPI specs (milliseconds)
   */
  FETCH_TIMEOUT: 10000,

  /**
   * Default number of retry attempts for fetching specs
   */
  FETCH_RETRIES: 3,

  /**
   * Default retry backoff delay (milliseconds)
   */
  RETRY_DELAY: 5000,

  /**
   * Default output format
   */
  OUTPUT_FORMAT: 'text' as const,

  /**
   * Include code examples in output by default
   */
  INCLUDE_CODE_EXAMPLES: true,

  /**
   * Fail on warnings by default
   */
  FAIL_ON_WARNING: false,

  /**
   * Debug mode off by default
   */
  DEBUG: false,
} as const;

/**
 * Validation rule names
 * These correspond to the rule IDs defined in the spec
 */
export const RULE_NAMES = {
  SPEC_ENDPOINT: 'spec-endpoint',
  OPERATIONID_NAMING: 'operationid-naming-convention',
  OPERATIONID_REQUIRED: 'operationid-required',
  OPERATIONID_UNIQUE: 'operationid-unique',
  SERVICE_PREFIX_VALID: 'service-prefix-valid',
  SCHEMA_VALIDATION: 'schema-validation',
  REQUIRED_FIELDS: 'required-fields',
  MISSING_SUMMARY: 'missing-summary',
  MISSING_DESCRIPTION: 'missing-description',
  DEPRECATED_ENDPOINT: 'deprecated-endpoint',
} as const;

/**
 * Rule categories for organization
 */
export const RULE_CATEGORIES = {
  NAMING: 'naming',
  STRUCTURE: 'structure',
  DOCUMENTATION: 'documentation',
  SCHEMA: 'schema',
  ACCESSIBILITY: 'accessibility',
} as const;

/**
 * Default rule severity configuration
 * Maps rule names to their default severity levels
 */
export const DEFAULT_RULE_SEVERITY: Record<string, 'error' | 'warning' | 'info'> = {
  [RULE_NAMES.SPEC_ENDPOINT]: 'error',
  [RULE_NAMES.OPERATIONID_NAMING]: 'error',
  [RULE_NAMES.OPERATIONID_REQUIRED]: 'error',
  [RULE_NAMES.OPERATIONID_UNIQUE]: 'error',
  [RULE_NAMES.SERVICE_PREFIX_VALID]: 'error',
  [RULE_NAMES.SCHEMA_VALIDATION]: 'error',
  [RULE_NAMES.REQUIRED_FIELDS]: 'error',
  [RULE_NAMES.MISSING_SUMMARY]: 'warning',
  [RULE_NAMES.MISSING_DESCRIPTION]: 'info',
  [RULE_NAMES.DEPRECATED_ENDPOINT]: 'warning',
} as const;

/**
 * Exit codes for CLI
 */
export const EXIT_CODES = {
  SUCCESS: 0,           // Validation passed
  VALIDATION_FAILED: 1, // Validation errors found
  CONFIG_ERROR: 2,      // Configuration error
  FETCH_ERROR: 3,       // Failed to fetch OpenAPI spec
  UNKNOWN_ERROR: 4,     // Unexpected error
} as const;

/**
 * HTTP methods supported by OpenAPI
 */
export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete' | 'options' | 'head' | 'trace';

/**
 * HTTP methods that can have requestBody
 * GET, HEAD, and DELETE typically don't have request bodies
 */
export const METHODS_WITH_REQUEST_BODY = ['post', 'put', 'patch'] as const;

/**
 * HTTP methods that must have responses
 * All methods should have response definitions
 */
export const METHODS_REQUIRING_RESPONSES = [
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
  'trace',
] as const;

/**
 * HTTP status codes that indicate success
 */
export const SUCCESS_STATUS_CODES = [200, 201, 202, 204] as const;

/**
 * Regex pattern for operationId naming convention
 * Format: {servicePrefix}{Action}{Resource}
 * Examples: queueSubmitJob, readerProcessDocument, storageUploadFile
 */
export const OPERATIONID_PATTERN = /^[a-z]+[A-Z][a-zA-Z0-9]*$/;

/**
 * Regex pattern for extracting service prefix from operationId
 * Matches lowercase prefix at the start of the operationId
 */
export const SERVICE_PREFIX_PATTERN = /^[a-z]+/;

/**
 * Common action verbs for operationId naming
 * Used for suggestions and validation
 */
export const COMMON_ACTIONS = [
  'get',
  'list',
  'create',
  'update',
  'delete',
  'submit',
  'process',
  'upload',
  'download',
  'search',
  'validate',
  'execute',
  'cancel',
  'retry',
] as const;

/**
 * Version of the validator tool
 * Updated from package.json during build
 */
export const VALIDATOR_VERSION = '1.0.0';

/**
 * Reference documentation URLs
 */
export const DOCUMENTATION_URLS = {
  OPENAPI_SPEC: 'https://spec.openapis.org/oas/v3.0.3',
  MECH_STANDARDS: 'https://github.com/dundas/mech/blob/main/OPENAPI_ENDPOINT_STANDARDIZATION.md',
  VALIDATOR_DOCS: 'https://github.com/dundas/mech-openapi-validator#readme',
} as const;

/**
 * Output format types
 */
export const OUTPUT_FORMATS = ['text', 'json', 'github-actions'] as const;

/**
 * Severity levels
 */
export const SEVERITY_LEVELS = ['off', 'info', 'warning', 'error'] as const;
