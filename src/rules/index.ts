/**
 * Validation Rules Index
 *
 * Exports all validation rules and provides helper to register them
 */

import { ValidationRule } from '../types/validation';
import { RuleRegistryImpl } from '../validator/rule-registry';

// Import all rules
import { operationIdRequiredRule } from './operationid-required.rule';
import { operationIdNamingConventionRule } from './operationid-naming-convention.rule';
import { operationIdUniqueRule } from './operationid-unique.rule';
import { servicePrefixValidRule } from './service-prefix-valid.rule';
import { requiredFieldsRule } from './required-fields.rule';
import { missingSummaryRule } from './missing-summary.rule';
import { missingDescriptionRule } from './missing-description.rule';
import { deprecatedEndpointRule } from './deprecated-endpoint.rule';

/**
 * All built-in validation rules
 */
export const builtInRules: ValidationRule[] = [
  servicePrefixValidRule,        // Must run first to validate config
  operationIdRequiredRule,       // Check operationId exists
  operationIdNamingConventionRule, // Check naming pattern
  operationIdUniqueRule,         // Check uniqueness
  requiredFieldsRule,            // Check required fields
  missingSummaryRule,            // Documentation check (warning)
  missingDescriptionRule,        // Documentation check (info)
  deprecatedEndpointRule,        // Deprecation check (warning)
];

/**
 * Export individual rules for direct access
 */
export {
  operationIdRequiredRule,
  operationIdNamingConventionRule,
  operationIdUniqueRule,
  servicePrefixValidRule,
  requiredFieldsRule,
  missingSummaryRule,
  missingDescriptionRule,
  deprecatedEndpointRule,
};

/**
 * Register all built-in rules to a registry
 *
 * @param registry - Rule registry to register rules to
 */
export function registerBuiltInRules(registry: RuleRegistryImpl): void {
  for (const rule of builtInRules) {
    registry.register(rule);
  }
}

/**
 * Get built-in rules by category
 *
 * @param category - Rule category
 * @returns Array of rules in the category
 */
export function getRulesByCategory(category: string): ValidationRule[] {
  return builtInRules.filter((rule) => rule.category === category);
}

/**
 * Get built-in rules by severity
 *
 * @param severity - Rule severity
 * @returns Array of rules with the severity
 */
export function getRulesBySeverity(severity: 'error' | 'warning' | 'info'): ValidationRule[] {
  return builtInRules.filter((rule) => rule.defaultSeverity === severity);
}
