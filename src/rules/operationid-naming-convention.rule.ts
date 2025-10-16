/**
 * operationid-naming-convention rule
 *
 * Validates operationId follows {servicePrefix}{Action}{Resource} pattern
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import {
  RULE_NAMES,
  RULE_CATEGORIES,
  OPERATIONID_PATTERN,
  SERVICE_PREFIX_PATTERN,
  DOCUMENTATION_URLS,
} from '../constants';
import { hasOperationId } from '../utils/type-guards';

/**
 * operationid-naming-convention rule implementation
 * operationId must follow {servicePrefix}{Action}{Resource} pattern
 * Examples: queueSubmitJob, readerProcessDocument, storageUploadFile
 */
export const operationIdNamingConventionRule: ValidationRule = {
  name: RULE_NAMES.OPERATIONID_NAMING,
  description: 'operationId must follow {servicePrefix}{Action}{Resource} naming convention',
  defaultSeverity: 'error',
  category: RULE_CATEGORIES.NAMING,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    // Skip if no operationId (handled by operationid-required rule)
    if (!hasOperationId(operation)) {
      return violations;
    }

    const operationId = operation.operationId;
    const { servicePrefix } = context.config;

    // Check if operationId follows the pattern
    if (!OPERATIONID_PATTERN.test(operationId)) {
      violations.push({
        rule: RULE_NAMES.OPERATIONID_NAMING,
        severity: 'error',
        path: context.path,
        method: context.method,
        message: `operationId "${operationId}" does not follow naming convention`,
        details: 'operationId must follow pattern: {servicePrefix}{Action}{Resource}',
        expected: `${servicePrefix}{Action}{Resource} (e.g., ${servicePrefix}CreateResource)`,
        actual: operationId,
        fix: 'Use camelCase starting with service prefix, followed by action verb and resource name',
        reference: DOCUMENTATION_URLS.MECH_STANDARDS,
        codeExample: `// Correct format
operationId: ${servicePrefix}${extractActionFromMethod(context.method)}${extractResourceFromPath(context.path)}

// Examples:
// - ${servicePrefix}SubmitJob
// - ${servicePrefix}GetJobDetails
// - ${servicePrefix}ListJobs`,
      });

      return violations;
    }

    // Check if operationId starts with service prefix
    const prefixMatch = operationId.match(SERVICE_PREFIX_PATTERN);
    if (!prefixMatch || prefixMatch[0] !== servicePrefix) {
      violations.push({
        rule: RULE_NAMES.OPERATIONID_NAMING,
        severity: 'error',
        path: context.path,
        method: context.method,
        message: `operationId "${operationId}" does not start with service prefix "${servicePrefix}"`,
        details: `All operationIds must start with the service prefix "${servicePrefix}"`,
        expected: `operationId starting with "${servicePrefix}"`,
        actual: operationId,
        fix: `Change operationId to start with "${servicePrefix}"`,
        reference: DOCUMENTATION_URLS.MECH_STANDARDS,
        codeExample: `// Correct:
operationId: ${servicePrefix}${capitalizeFirst(operationId.replace(SERVICE_PREFIX_PATTERN, ''))}

// Current (incorrect):
operationId: ${operationId}`,
      });
    }

    return violations;
  },
};

/**
 * Extract action verb from HTTP method
 */
function extractActionFromMethod(method: string): string {
  const actionMap: Record<string, string> = {
    get: 'Get',
    post: 'Create',
    put: 'Update',
    patch: 'Update',
    delete: 'Delete',
  };

  return actionMap[method.toLowerCase()] || 'Execute';
}

/**
 * Extract resource name from path
 */
function extractResourceFromPath(path: string): string {
  const segments = path.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1] || 'Resource';

  // Remove path parameters and convert to PascalCase
  return lastSegment
    .replace(/\{.*?\}/g, '')
    .split('-')
    .map((part) => capitalizeFirst(part))
    .join('');
}

/**
 * Capitalize first letter of string
 */
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
