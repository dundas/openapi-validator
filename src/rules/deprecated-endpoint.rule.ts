/**
 * deprecated-endpoint rule
 *
 * Detects and warns about deprecated endpoints
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import { RULE_NAMES, RULE_CATEGORIES, DOCUMENTATION_URLS } from '../constants';
import { isDeprecated } from '../utils/type-guards';

/**
 * deprecated-endpoint rule implementation
 * Warns when operations are marked as deprecated
 */
export const deprecatedEndpointRule: ValidationRule = {
  name: RULE_NAMES.DEPRECATED_ENDPOINT,
  description: 'Warns about deprecated endpoints',
  defaultSeverity: 'warning',
  category: RULE_CATEGORIES.ACCESSIBILITY,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    if (isDeprecated(operation)) {
      violations.push({
        rule: RULE_NAMES.DEPRECATED_ENDPOINT,
        severity: 'warning',
        path: context.path,
        method: context.method,
        message: 'Endpoint is deprecated',
        details: 'This operation is marked as deprecated and should be avoided in new implementations',
        expected: 'non-deprecated endpoint',
        actual: 'deprecated: true',
        fix: 'Use alternative non-deprecated endpoint or remove deprecation flag',
        reference: DOCUMENTATION_URLS.OPENAPI_SPEC,
        codeExample: `// If you have a replacement endpoint, use it instead
// If this is still needed, remove the deprecated flag:

/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     deprecated: false  # or remove this line
 */`,
      });
    }

    return violations;
  },
};
