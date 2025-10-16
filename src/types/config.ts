/**
 * Configuration types for the validator
 *
 * Based on data-model.md specification
 */

import { ValidationRule } from './validation';

/**
 * Configuration options for the validator
 */
export interface ValidatorConfig {
  /**
   * Service prefix for operationId validation (required)
   * Must be one of the approved prefixes
   */
  servicePrefix: string;

  /**
   * URL to fetch OpenAPI spec from (optional)
   * Either specUrl or specFile must be provided
   */
  specUrl?: string;

  /**
   * Local file path to OpenAPI spec (optional)
   * Either specUrl or specFile must be provided
   */
  specFile?: string;

  /**
   * Timeout for fetching spec from URL (milliseconds)
   * Default: 10000 (10 seconds)
   */
  timeout?: number;

  /**
   * Number of retries for fetching spec
   * Default: 3
   */
  retries?: number;

  /**
   * Rule configuration (optional)
   * Maps rule name to severity level
   * 'off' = disabled, 'info' = informational, 'warning' = warn, 'error' = error
   */
  rules?: Partial<Record<string, 'off' | 'info' | 'warning' | 'error'>>;

  /**
   * Custom validation rules (plugins)
   */
  plugins?: ValidationRule[];

  /**
   * Output format (optional)
   * Default: 'text'
   */
  format?: 'text' | 'json' | 'github-actions';

  /**
   * Include code examples in output (optional)
   * Default: true
   */
  includeCodeExamples?: boolean;

  /**
   * Fail on warnings (optional)
   * Default: false
   */
  failOnWarning?: boolean;

  /**
   * Debug mode (optional)
   * Default: false
   */
  debug?: boolean;
}

/**
 * Configuration for individual validation rules
 */
export interface RuleConfig {
  /**
   * Rule severity
   * 'off' = disabled
   * 'info' = informational
   * 'warning' = warn but don't fail
   * 'error' = fail validation
   */
  severity: 'off' | 'info' | 'warning' | 'error';

  /**
   * Rule-specific options (optional)
   * Each rule can define its own option schema
   */
  options?: Record<string, unknown>;
}

/**
 * Options for fetching OpenAPI specs from URLs
 */
export interface FetchOptions {
  /**
   * Timeout in milliseconds
   * Default: 10000
   */
  timeout?: number;

  /**
   * Number of retry attempts
   * Default: 3
   */
  retries?: number;

  /**
   * Additional headers to send with request
   */
  headers?: Record<string, string>;

  /**
   * Follow redirects
   * Default: true
   */
  followRedirects?: boolean;
}

/**
 * CLI command options
 */
export interface CLIOptions extends ValidatorConfig {
  /**
   * Command to execute
   */
  command: 'validate' | 'check' | 'report';

  /**
   * Verbose output (optional)
   */
  verbose?: boolean;

  /**
   * Output file path (optional)
   * If not specified, writes to stdout
   */
  output?: string;

  /**
   * Exit with error code on validation failure (optional)
   * Default: true for 'check' command, false for 'validate'
   */
  exitOnError?: boolean;
}

/**
 * GitHub Action inputs
 */
export interface GitHubActionInputs {
  /**
   * Service prefix (required)
   */
  'service-prefix': string;

  /**
   * URL to fetch spec from (optional)
   */
  'spec-url'?: string;

  /**
   * Path to spec file in repo (optional)
   */
  'spec-file'?: string;

  /**
   * Fail on errors (optional)
   * Default: true
   */
  'fail-on-error'?: boolean;

  /**
   * Fail on warnings (optional)
   * Default: false
   */
  'fail-on-warning'?: boolean;

  /**
   * Post PR comment with results (optional)
   * Default: true
   */
  'comment-pr'?: boolean;

  /**
   * Timeout in seconds (optional)
   * Default: 30
   */
  'timeout'?: number;
}

/**
 * GitHub Action outputs
 */
export interface GitHubActionOutputs {
  /**
   * Validation result (valid/invalid)
   */
  'result': 'valid' | 'invalid';

  /**
   * Number of errors found
   */
  'error-count': string;

  /**
   * Number of warnings found
   */
  'warning-count': string;

  /**
   * Compliance rate (0.0 to 1.0)
   */
  'compliance-rate': string;

  /**
   * Path to detailed JSON report (if saved)
   */
  'report-path'?: string;
}
