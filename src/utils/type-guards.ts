/**
 * Type guard utilities for runtime type checking
 *
 * Provides runtime validation for TypeScript types
 */

import { OpenAPIV3 } from 'openapi-types';
import { ValidationResult, RuleViolation, ValidationSummary } from '../types';
import { ValidatorConfig } from '../types/config';
import { ValidationRule } from '../types/validation';
import { APPROVED_SERVICE_PREFIXES, HttpMethod } from '../constants';

/**
 * Type guard to check if value is an OpenAPI 3.0 document
 */
export function isOpenAPIDocument(value: unknown): value is OpenAPIV3.Document {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const doc = value as Record<string, unknown>;

  return (
    typeof doc.openapi === 'string' &&
    doc.openapi.startsWith('3.0') &&
    typeof doc.info === 'object' &&
    doc.info !== null &&
    typeof doc.paths === 'object' &&
    doc.paths !== null
  );
}

/**
 * Type guard to check if value is a valid HTTP method
 */
export function isHttpMethod(value: unknown): value is HttpMethod {
  const validMethods: HttpMethod[] = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'trace'];
  return typeof value === 'string' && validMethods.includes(value as HttpMethod);
}

/**
 * Type guard to check if value is a ValidationResult
 */
export function isValidationResult(value: unknown): value is ValidationResult {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;

  return (
    typeof result.valid === 'boolean' &&
    Array.isArray(result.errors) &&
    Array.isArray(result.warnings) &&
    Array.isArray(result.info) &&
    isValidationSummary(result.summary) &&
    typeof result.metadata === 'object' &&
    result.metadata !== null
  );
}

/**
 * Type guard to check if value is a RuleViolation
 */
export function isRuleViolation(value: unknown): value is RuleViolation {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const violation = value as Record<string, unknown>;

  return (
    typeof violation.rule === 'string' &&
    (violation.severity === 'error' || violation.severity === 'warning' || violation.severity === 'info') &&
    typeof violation.path === 'string' &&
    typeof violation.method === 'string' &&
    typeof violation.message === 'string'
  );
}

/**
 * Type guard to check if value is a ValidationSummary
 */
export function isValidationSummary(value: unknown): value is ValidationSummary {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const summary = value as Record<string, unknown>;

  return (
    typeof summary.totalOperations === 'number' &&
    typeof summary.compliantOperations === 'number' &&
    typeof summary.complianceRate === 'number' &&
    typeof summary.errorCount === 'number' &&
    typeof summary.warningCount === 'number' &&
    typeof summary.infoCount === 'number'
  );
}

/**
 * Type guard to check if value is a ValidatorConfig
 */
export function isValidatorConfig(value: unknown): value is ValidatorConfig {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const config = value as Record<string, unknown>;

  return (
    typeof config.servicePrefix === 'string' &&
    (config.specUrl === undefined || typeof config.specUrl === 'string') &&
    (config.specFile === undefined || typeof config.specFile === 'string')
  );
}

/**
 * Type guard to check if value is a ValidationRule
 */
export function isValidationRule(value: unknown): value is ValidationRule {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const rule = value as Record<string, unknown>;

  return (
    typeof rule.name === 'string' &&
    typeof rule.description === 'string' &&
    (rule.defaultSeverity === 'error' || rule.defaultSeverity === 'warning' || rule.defaultSeverity === 'info') &&
    typeof rule.validate === 'function'
  );
}

/**
 * Type guard to check if value is an approved service prefix
 */
export function isApprovedServicePrefix(value: unknown): value is typeof APPROVED_SERVICE_PREFIXES[number] {
  return typeof value === 'string' && APPROVED_SERVICE_PREFIXES.includes(value as any);
}

/**
 * Type guard to check if value is a non-empty string
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0;
}

/**
 * Type guard to check if value is a valid URL
 */
export function isValidUrl(value: unknown): boolean {
  if (typeof value !== 'string') {
    return false;
  }

  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Type guard to check if value is a valid file path
 */
export function isValidFilePath(value: unknown): boolean {
  if (typeof value !== 'string' || value.length === 0) {
    return false;
  }

  // Basic path validation - not empty and doesn't contain null bytes
  return !value.includes('\0');
}

/**
 * Type guard to check if operation has operationId
 */
export function hasOperationId(operation: OpenAPIV3.OperationObject): operation is OpenAPIV3.OperationObject & { operationId: string } {
  return typeof operation.operationId === 'string' && operation.operationId.length > 0;
}

/**
 * Type guard to check if operation has summary
 */
export function hasSummary(operation: OpenAPIV3.OperationObject): operation is OpenAPIV3.OperationObject & { summary: string } {
  return typeof operation.summary === 'string' && operation.summary.length > 0;
}

/**
 * Type guard to check if operation has description
 */
export function hasDescription(operation: OpenAPIV3.OperationObject): operation is OpenAPIV3.OperationObject & { description: string } {
  return typeof operation.description === 'string' && operation.description.length > 0;
}

/**
 * Type guard to check if operation is deprecated
 */
export function isDeprecated(operation: OpenAPIV3.OperationObject): boolean {
  return operation.deprecated === true;
}

/**
 * Type guard to check if operation has requestBody
 */
export function hasRequestBody(operation: OpenAPIV3.OperationObject): operation is OpenAPIV3.OperationObject & { requestBody: OpenAPIV3.RequestBodyObject | OpenAPIV3.ReferenceObject } {
  return operation.requestBody !== undefined;
}

/**
 * Type guard to check if operation has responses
 */
export function hasResponses(operation: OpenAPIV3.OperationObject): operation is OpenAPIV3.OperationObject & { responses: OpenAPIV3.ResponsesObject } {
  return (
    operation.responses !== undefined &&
    typeof operation.responses === 'object' &&
    Object.keys(operation.responses).length > 0
  );
}

/**
 * Type guard to check if value is a plain object
 */
export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.prototype.toString.call(value) === '[object Object]'
  );
}

/**
 * Validate that required config properties are present
 * Throws ConfigurationError if validation fails
 */
export function assertValidConfig(config: unknown): asserts config is ValidatorConfig {
  if (!isValidatorConfig(config)) {
    throw new Error('Invalid validator configuration');
  }

  if (!config.servicePrefix) {
    throw new Error('servicePrefix is required in validator configuration');
  }

  if (!config.specUrl && !config.specFile) {
    throw new Error('Either specUrl or specFile must be provided in validator configuration');
  }

  if (config.specUrl && !isValidUrl(config.specUrl)) {
    throw new Error(`Invalid specUrl: ${config.specUrl}`);
  }

  if (config.specFile && !isValidFilePath(config.specFile)) {
    throw new Error(`Invalid specFile: ${config.specFile}`);
  }
}

/**
 * Validate that value is an OpenAPI document
 * Throws SpecParseError if validation fails
 */
export function assertOpenAPIDocument(value: unknown): asserts value is OpenAPIV3.Document {
  if (!isOpenAPIDocument(value)) {
    throw new Error('Invalid OpenAPI document: missing required fields (openapi, info, paths)');
  }
}

/**
 * Validate that value is a validation rule
 * Throws Error if validation fails
 */
export function assertValidationRule(value: unknown): asserts value is ValidationRule {
  if (!isValidationRule(value)) {
    throw new Error('Invalid validation rule: missing required fields (name, description, defaultSeverity, validate)');
  }
}
