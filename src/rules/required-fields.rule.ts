/**
 * required-fields rule
 *
 * Validates that operations have required fields (requestBody for POST/PUT/PATCH, responses for all)
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import {
  RULE_NAMES,
  RULE_CATEGORIES,
  METHODS_WITH_REQUEST_BODY,
  DOCUMENTATION_URLS,
} from '../constants';
import { hasRequestBody, hasResponses } from '../utils/type-guards';

/**
 * required-fields rule implementation
 * - POST/PUT/PATCH operations should have requestBody
 * - All operations must have responses
 */
export const requiredFieldsRule: ValidationRule = {
  name: RULE_NAMES.REQUIRED_FIELDS,
  description: 'Operations must have required fields (requestBody for POST/PUT/PATCH, responses for all)',
  defaultSeverity: 'error',
  category: RULE_CATEGORIES.STRUCTURE,

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    // Check if method should have requestBody
    if (METHODS_WITH_REQUEST_BODY.includes(context.method as any)) {
      if (!hasRequestBody(operation)) {
        violations.push({
          rule: RULE_NAMES.REQUIRED_FIELDS,
          severity: 'error',
          path: context.path,
          method: context.method,
          message: `${context.method.toUpperCase()} operation missing requestBody`,
          details: `${context.method.toUpperCase()} operations typically require a requestBody definition`,
          expected: 'requestBody field defined',
          actual: 'requestBody missing',
          fix: 'Add requestBody definition to the operation',
          reference: DOCUMENTATION_URLS.OPENAPI_SPEC,
          codeExample: `/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [...]
 *             properties:
 *               ...
 */`,
        });
      }
    }

    // Check if operation has responses
    if (!hasResponses(operation)) {
      violations.push({
        rule: RULE_NAMES.REQUIRED_FIELDS,
        severity: 'error',
        path: context.path,
        method: context.method,
        message: 'Operation missing responses',
        details: 'All operations must define at least one response',
        expected: 'responses field with at least one status code',
        actual: 'responses missing or empty',
        fix: 'Add responses definition to the operation',
        reference: DOCUMENTATION_URLS.OPENAPI_SPEC,
        codeExample: `/**
 * @openapi
 * ${context.path}:
 *   ${context.method}:
 *     responses:
 *       200:
 *         description: Success
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       400:
 *         description: Bad request
 */`,
      });
    }

    return violations;
  },
};
