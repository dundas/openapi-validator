/**
 * Validation rule and context types
 *
 * Based on data-model.md specification
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from './index';
import { ValidatorConfig } from './config';

/**
 * Base interface that all validation rules must implement
 * Uses Strategy pattern for pluggable validation logic
 */
export interface ValidationRule {
  /**
   * Unique identifier for the rule
   * Examples: 'operationid-naming-convention', 'missing-summary'
   */
  name: string;

  /**
   * Human-readable description of what the rule validates
   */
  description: string;

  /**
   * Default severity level for violations
   * Can be overridden in configuration
   */
  defaultSeverity: 'error' | 'warning' | 'info';

  /**
   * Whether the rule can provide auto-fix suggestions
   */
  fixable?: boolean;

  /**
   * Rule category for organization
   * Examples: 'naming', 'structure', 'documentation', 'schema'
   */
  category?: string;

  /**
   * Validation function that checks an operation
   *
   * @param operation - The OpenAPI operation to validate
   * @param context - Validation context with spec and configuration
   * @returns Array of violations found (empty if valid)
   */
  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] | Promise<RuleViolation[]>;

  /**
   * Optional initialization function called before validation starts
   * Useful for rules that need to analyze the entire spec first
   *
   * @param spec - Complete OpenAPI specification
   * @param config - Validator configuration
   */
  initialize?(
    spec: OpenAPIV3.Document,
    config: ValidatorConfig
  ): void | Promise<void>;
}

/**
 * Context object passed to validation rules
 * Provides access to the full spec and operation details
 */
export interface ValidationContext {
  /**
   * Complete OpenAPI specification being validated
   */
  spec: OpenAPIV3.Document;

  /**
   * Current API path being validated
   * Example: '/api/jobs'
   */
  path: string;

  /**
   * HTTP method being validated
   * Example: 'get', 'post', 'put', 'patch', 'delete'
   */
  method: string;

  /**
   * Validator configuration
   */
  config: ValidatorConfig;

  /**
   * Set of all operationIds in the spec
   * Used for uniqueness validation
   */
  operationIds: Set<string>;

  /**
   * Additional metadata that rules can share
   */
  metadata?: Record<string, unknown>;
}

/**
 * Represents an auto-fix suggestion for a violation
 */
export interface FixSuggestion {
  /**
   * Type of fix to apply
   */
  type: 'replace' | 'add' | 'remove';

  /**
   * JSON pointer path to the field to fix
   * Example: '/paths/~1api~1jobs/post/operationId'
   */
  path: string;

  /**
   * Current value (for replace/remove)
   */
  currentValue?: unknown;

  /**
   * Suggested new value (for replace/add)
   */
  suggestedValue?: unknown;

  /**
   * Human-readable description of the fix
   */
  description: string;

  /**
   * Confidence level in the fix (0.0 to 1.0)
   * 1.0 = completely confident, safe to auto-apply
   * 0.5 = reasonable guess, requires review
   */
  confidence: number;
}

/**
 * Registry for managing validation rules
 */
export interface RuleRegistry {
  /**
   * Register a new validation rule
   */
  register(rule: ValidationRule): void;

  /**
   * Get a rule by name
   */
  get(name: string): ValidationRule | undefined;

  /**
   * Get all registered rules
   */
  getAll(): ValidationRule[];

  /**
   * Check if a rule is registered
   */
  has(name: string): boolean;

  /**
   * Get enabled rules based on configuration
   */
  getEnabled(config: ValidatorConfig): ValidationRule[];
}

/**
 * Result of a single rule execution
 */
export interface RuleExecutionResult {
  /**
   * Rule that was executed
   */
  rule: ValidationRule;

  /**
   * Violations found by the rule
   */
  violations: RuleViolation[];

  /**
   * Execution time in milliseconds
   */
  duration: number;

  /**
   * Whether the rule execution succeeded
   */
  success: boolean;

  /**
   * Error message if rule execution failed
   */
  error?: string;
}

/**
 * Options for running validation
 */
export interface ValidationOptions {
  /**
   * Specific rules to run (default: all enabled rules)
   */
  rules?: string[];

  /**
   * Whether to stop on first error
   */
  failFast?: boolean;

  /**
   * Maximum concurrent rule executions
   */
  concurrency?: number;

  /**
   * Whether to collect detailed execution metrics
   */
  collectMetrics?: boolean;
}
