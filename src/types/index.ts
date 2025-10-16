/**
 * Core validation types
 *
 * Based on data-model.md specification
 */

/**
 * Primary output type representing complete validation result
 */
export interface ValidationResult {
  /**
   * Overall validation status
   * true = no errors (warnings are allowed)
   * false = one or more errors found
   */
  valid: boolean;

  /**
   * Array of validation errors (severity: 'error')
   * Errors prevent merging in strict mode
   */
  errors: RuleViolation[];

  /**
   * Array of validation warnings (severity: 'warning')
   * Warnings do not block merging but should be addressed
   */
  warnings: RuleViolation[];

  /**
   * Array of informational messages (severity: 'info')
   * Purely informational, no action required
   */
  info: RuleViolation[];

  /**
   * Summary statistics
   */
  summary: ValidationSummary;

  /**
   * Metadata about the validation run
   */
  metadata: ValidationMetadata;
}

/**
 * Represents a single validation rule violation
 */
export interface RuleViolation {
  /**
   * Unique identifier of the validation rule
   * Examples: 'operationid-naming-convention', 'missing-summary'
   */
  rule: string;

  /**
   * Severity level of the violation
   * - error: Blocks PR merge (in strict mode)
   * - warning: Does not block but should be addressed
   * - info: Informational only
   */
  severity: 'error' | 'warning' | 'info';

  /**
   * OpenAPI path where violation occurred
   * Examples: '/api/jobs', '/api/apps/{appId}/storage'
   */
  path: string;

  /**
   * HTTP method where violation occurred
   * Examples: 'get', 'post', 'put', 'patch', 'delete'
   */
  method: string;

  /**
   * Human-readable description of the violation
   */
  message: string;

  /**
   * Additional details or context (optional)
   */
  details?: string;

  /**
   * Expected value or format (optional)
   */
  expected?: string;

  /**
   * Actual value that caused the violation (optional)
   */
  actual?: string;

  /**
   * Suggested fix or remediation steps (optional)
   */
  fix?: string;

  /**
   * Reference to documentation (optional)
   */
  reference?: string;

  /**
   * Code example showing the fix (optional)
   */
  codeExample?: string;
}

/**
 * Summary statistics for the validation run
 */
export interface ValidationSummary {
  /**
   * Total number of operations in the OpenAPI spec
   */
  totalOperations: number;

  /**
   * Number of operations that passed all validation rules
   */
  compliantOperations: number;

  /**
   * Compliance rate (compliantOperations / totalOperations)
   * Range: 0.0 to 1.0
   */
  complianceRate: number;

  /**
   * Total number of errors found
   */
  errorCount: number;

  /**
   * Total number of warnings found
   */
  warningCount: number;

  /**
   * Total number of info messages
   */
  infoCount: number;

  /**
   * Breakdown by rule (optional)
   */
  ruleBreakdown?: Record<string, RuleStats>;
}

/**
 * Statistics for a specific rule
 */
export interface RuleStats {
  /**
   * Number of violations for this rule
   */
  violationCount: number;

  /**
   * Severity of violations
   */
  severity: 'error' | 'warning' | 'info';

  /**
   * Pass rate for this rule
   */
  passRate: number;
}

/**
 * Metadata about the validation execution
 */
export interface ValidationMetadata {
  /**
   * Version of the validator tool
   */
  validatorVersion: string;

  /**
   * ISO 8601 timestamp when validation was performed
   */
  timestamp: string;

  /**
   * Service prefix used for validation
   */
  servicePrefix: string;

  /**
   * Source of the OpenAPI spec (URL or file path)
   */
  specSource: string;

  /**
   * OpenAPI specification version (optional)
   */
  specVersion?: string;

  /**
   * Duration of validation in milliseconds (optional)
   */
  duration?: number;

  /**
   * Enabled validation rules (optional)
   */
  enabledRules?: string[];

  /**
   * Environment information (optional)
   */
  environment?: {
    node: string;
    os: string;
    ci?: boolean;
  };
}

/**
 * Response wrapper for API operations
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  status?: number;
}
