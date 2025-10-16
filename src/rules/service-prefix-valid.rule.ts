/**
 * service-prefix-valid rule
 *
 * Validates that configured service prefix is approved
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import {
  RULE_NAMES,
  RULE_CATEGORIES,
  APPROVED_SERVICE_PREFIXES,
  DOCUMENTATION_URLS,
} from '../constants';
import { isApprovedServicePrefix } from '../utils/type-guards';

// Track if we've already reported (only report once per validation run)
let hasReportedPrefix = false;

/**
 * service-prefix-valid rule implementation
 * Validates that the configured service prefix is in the approved list
 *
 * This rule validates at the specification level, not per-operation
 */
export const servicePrefixValidRule: ValidationRule = {
  name: RULE_NAMES.SERVICE_PREFIX_VALID,
  description: 'Service prefix must be from the approved list',
  defaultSeverity: 'error',
  category: RULE_CATEGORIES.NAMING,

  async initialize(): Promise<void> {
    // Reset state for new validation run
    hasReportedPrefix = false;
  },

  validate(
    _operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    // Only report once per validation run (not per operation)
    if (hasReportedPrefix) {
      return violations;
    }

    const { servicePrefix } = context.config;

    if (!isApprovedServicePrefix(servicePrefix)) {
      hasReportedPrefix = true;

      violations.push({
        rule: RULE_NAMES.SERVICE_PREFIX_VALID,
        severity: 'error',
        path: context.path,
        method: context.method,
        message: `Invalid service prefix: "${servicePrefix}"`,
        details: `Service prefix must be one of the approved prefixes: ${APPROVED_SERVICE_PREFIXES.join(', ')}`,
        expected: `One of: ${APPROVED_SERVICE_PREFIXES.join(', ')}`,
        actual: servicePrefix,
        fix: 'Update validator configuration to use an approved service prefix',
        reference: DOCUMENTATION_URLS.MECH_STANDARDS,
        codeExample: `// Valid service prefixes:
${APPROVED_SERVICE_PREFIXES.map((prefix) => `// - ${prefix}`).join('\n')}

// Update your configuration:
{
  servicePrefix: '${APPROVED_SERVICE_PREFIXES[0]}', // Choose appropriate prefix
  // ... other config
}`,
      });
    }

    return violations;
  },
};
