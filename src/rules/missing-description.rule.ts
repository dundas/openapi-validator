/**
 * missing-description rule
 *
 * Validates that operations have description field (info level)
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import { RULE_NAMES, RULE_CATEGORIES, DOCUMENTATION_URLS } from '../constants';
import { hasDescription } from '../utils/type-guards';

/**
 * missing-description rule implementation
 * Operations should have a description field for detailed documentation
 * This is informational, not an error or warning
 */
export const missingDescriptionRule: ValidationRule = {
  name: RULE_NAMES.MISSING_DESCRIPTION,
  description: 'Operations should have a description field',
  defaultSeverity: 'info',
  category: RULE_CATEGORIES.DOCUMENTATION,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    if (!hasDescription(operation)) {
      violations.push({
        rule: RULE_NAMES.MISSING_DESCRIPTION,
        severity: 'info',
        path: context.path,
        method: context.method,
        message: 'Operation missing description',
        details: 'Description provides detailed information about the operation',
        expected: 'description field with detailed explanation',
        actual: 'description missing or empty',
        fix: 'Add description field to the operation',
        reference: DOCUMENTATION_URLS.OPENAPI_SPEC,
        codeExample: `/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     description: |
 *       Detailed description of what this operation does.
 *       Include information about:
 *       - Purpose and use cases
 *       - Important parameters
 *       - Expected behavior
 *       - Error conditions
 */`,
      });
    }

    return violations;
  },
};
