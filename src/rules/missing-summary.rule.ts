/**
 * missing-summary rule
 *
 * Validates that operations have summary field (warning level)
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import { RULE_NAMES, RULE_CATEGORIES, DOCUMENTATION_URLS } from '../constants';
import { hasSummary } from '../utils/type-guards';

/**
 * missing-summary rule implementation
 * Operations should have a summary field for documentation
 * This is a warning, not an error
 */
export const missingSummaryRule: ValidationRule = {
  name: RULE_NAMES.MISSING_SUMMARY,
  description: 'Operations should have a summary field',
  defaultSeverity: 'warning',
  category: RULE_CATEGORIES.DOCUMENTATION,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    if (!hasSummary(operation)) {
      violations.push({
        rule: RULE_NAMES.MISSING_SUMMARY,
        severity: 'warning',
        path: context.path,
        method: context.method,
        message: 'Operation missing summary',
        details: 'Summary provides a brief description of the operation',
        expected: 'summary field with brief description',
        actual: 'summary missing or empty',
        fix: 'Add summary field to the operation',
        reference: DOCUMENTATION_URLS.OPENAPI_SPEC,
        codeExample: `/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     summary: ${generateSummary(context)}
 */`,
      });
    }

    return violations;
  },
};

/**
 * Generate a suggested summary based on method and path
 */
function generateSummary(context: ValidationContext): string {
  const { method, path } = context;
  const resource = path.split('/').filter(Boolean).pop() || 'resource';

  const summaryMap: Record<string, string> = {
    get: path.includes('{') ? `Get ${resource} details` : `List ${resource}`,
    post: `Create new ${resource}`,
    put: `Update ${resource}`,
    patch: `Partially update ${resource}`,
    delete: `Delete ${resource}`,
  };

  return summaryMap[method.toLowerCase()] || `Execute ${method} on ${resource}`;
}
