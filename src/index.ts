/**
 * OpenAPI Validator
 *
 * Main entry point for the @dundas/openapi-validator package
 *
 * @packageDocumentation
 */

// Package version
export const version = '1.0.0';

// Core types
export type {
  ValidationResult,
  RuleViolation,
  ValidationSummary,
  ValidationMetadata,
  RuleStats,
  ApiResponse,
} from './types';

// Configuration types
export type {
  ValidatorConfig,
  RuleConfig,
  FetchOptions,
  CLIOptions,
  GitHubActionInputs,
  GitHubActionOutputs,
} from './types/config';

// Validation types
export type {
  ValidationRule,
  ValidationContext,
  FixSuggestion,
  RuleRegistry,
  RuleExecutionResult,
  ValidationOptions,
} from './types/validation';

// OpenAPI types
export type {
  OpenAPIDocument,
  OpenAPIOperation,
  OpenAPIParameter,
  OpenAPIRequestBody,
  OpenAPIResponse,
  OpenAPISchema,
  OpenAPIReference,
  OpenAPIPathItem,
  OpenAPIComponents,
  OpenAPISecurityScheme,
  OpenAPIServer,
  OpenAPITag,
  OpenAPIExternalDocs,
  OpenAPIMediaType,
  OpenAPIHeader,
  OpenAPIExample,
  OpenAPILink,
  OpenAPICallback,
  OpenAPIEncoding,
} from './types/openapi';

export {
  isReferenceObject,
  isSchemaObject,
  isParameterObject,
  isRequestBodyObject,
  isResponseObject,
  isHeaderObject,
  OpenAPIV3,
  OpenAPIV3_1,
} from './types/openapi';

// Constants
export {
  APPROVED_SERVICE_PREFIXES,
  OPENAPI_SPEC_ENDPOINT,
  DEFAULT_CONFIG,
  RULE_NAMES,
  RULE_CATEGORIES,
  DEFAULT_RULE_SEVERITY,
  EXIT_CODES,
  METHODS_WITH_REQUEST_BODY,
  METHODS_REQUIRING_RESPONSES,
  SUCCESS_STATUS_CODES,
  OPERATIONID_PATTERN,
  SERVICE_PREFIX_PATTERN,
  COMMON_ACTIONS,
  VALIDATOR_VERSION,
  DOCUMENTATION_URLS,
  OUTPUT_FORMATS,
  SEVERITY_LEVELS,
} from './constants';

export type { ServicePrefix, HttpMethod } from './constants';

// Error classes
export {
  ValidatorError,
  ConfigurationError,
  SpecFetchError,
  SpecParseError,
  RuleExecutionError,
  RuleNotFoundError,
  InvalidServicePrefixError,
  FileError,
  TimeoutError,
  NetworkError,
  isValidatorError,
  isConfigurationError,
  isSpecFetchError,
  isSpecParseError,
  isRuleExecutionError,
  isRetryableError,
  formatError,
  createErrorFromResponse,
} from './utils/errors';

// Type guards
export {
  isOpenAPIDocument,
  isHttpMethod,
  isValidationResult,
  isRuleViolation,
  isValidationSummary,
  isValidatorConfig,
  isValidationRule,
  isApprovedServicePrefix,
  isNonEmptyString,
  isValidUrl,
  isValidFilePath,
  hasOperationId,
  hasSummary,
  hasDescription,
  isDeprecated,
  hasRequestBody,
  hasResponses,
  isPlainObject,
  assertValidConfig,
  assertOpenAPIDocument,
  assertValidationRule,
} from './utils/type-guards';

// Spec parser utilities
export {
  fetchSpec,
  loadSpecFromFile,
  parseSpec,
  extractOperations,
  getOperation,
  getAllOperationIds,
} from './utils/spec-parser';

// Validator
export { RuleRegistryImpl, ruleRegistry, createRegistry } from './validator/rule-registry';
export { ValidationEngine, createValidationEngine } from './validator/validation-engine';
export {
  formatAsText,
  formatAsJson,
  formatAsGitHubActions,
  formatResult,
} from './validator/result-formatter';

// Rules
export {
  builtInRules,
  registerBuiltInRules,
  getRulesByCategory,
  getRulesBySeverity,
  operationIdRequiredRule,
  operationIdNamingConventionRule,
  operationIdUniqueRule,
  servicePrefixValidRule,
  requiredFieldsRule,
  missingSummaryRule,
  missingDescriptionRule,
  deprecatedEndpointRule,
} from './rules';

// Programmatic API
export {
  OpenAPIValidator,
  createValidator,
  validateFromUrl,
  validateFromFile,
  validateSpec,
} from './api/validator';

export {
  ValidatorConfigBuilder,
  createConfigBuilder,
} from './api/config-builder';

// CLI (for programmatic use)
export { runValidation } from './cli/runner';
