/**
 * operationid-required rule
 *
 * Validates that all operations have an operationId
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import { RULE_NAMES, RULE_CATEGORIES, DOCUMENTATION_URLS } from '../constants';
import { hasOperationId } from '../utils/type-guards';

/**
 * operationid-required rule implementation
 * All operations must have an operationId defined
 */
export const operationIdRequiredRule: ValidationRule = {
  name: RULE_NAMES.OPERATIONID_REQUIRED,
  description: 'All operations must have an operationId',
  defaultSeverity: 'error',
  category: RULE_CATEGORIES.NAMING,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    if (!hasOperationId(operation)) {
      violations.push({
        rule: RULE_NAMES.OPERATIONID_REQUIRED,
        severity: 'error',
        path: context.path,
        method: context.method,
        message: 'Operation is missing operationId',
        details: 'Every operation in the OpenAPI spec must have a unique operationId',
        expected: 'operationId field defined',
        actual: 'operationId missing or empty',
        fix: `Add operationId to ${context.method.toUpperCase()} ${context.path}`,
        reference: DOCUMENTATION_URLS.MECH_STANDARDS,
        codeExample: `/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     operationId: ${context.config.servicePrefix}${suggestOperationId(context)}
 *     summary: Your operation summary
 */`,
      });
    }

    return violations;
  },
};

/**
 * Suggest an operationId based on path and method
 */
function suggestOperationId(context: ValidationContext): string {
  const { method, path } = context;

  // Extract resource from path (last segment)
  const segments = path.split('/').filter(Boolean);
  const lastSegment = segments[segments.length - 1] || 'Resource';

  // Remove path parameters and convert to PascalCase
  const resource = lastSegment
    .replace(/\{.*?\}/g, '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

  // Map HTTP methods to actions
  const actionMap: Record<string, string> = {
    get: segments.length > 2 || lastSegment.includes('{') ? 'Get' : 'List',
    post: 'Create',
    put: 'Update',
    patch: 'Update',
    delete: 'Delete',
  };

  const action = actionMap[method.toLowerCase()] || 'Execute';

  return `${action}${resource}`;
}
