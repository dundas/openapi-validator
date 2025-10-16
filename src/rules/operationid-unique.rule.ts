/**
 * operationid-unique rule
 *
 * Validates that operationIds are unique across the spec
 */

import { OpenAPIV3 } from 'openapi-types';
import { RuleViolation } from '../types';
import { ValidationRule, ValidationContext } from '../types/validation';
import { RULE_NAMES, RULE_CATEGORIES, DOCUMENTATION_URLS } from '../constants';
import { hasOperationId } from '../utils/type-guards';
import { extractOperations } from '../utils/spec-parser';

// Track duplicate operationIds (stored outside the rule object)
const duplicatesMap = new Map<string, Array<{ path: string; method: string }>>();

/**
 * operationid-unique rule implementation
 * Validates that no two operations share the same operationId
 *
 * Note: This rule uses the initialize() method to scan all operations
 * and detect duplicates across the entire specification
 */
export const operationIdUniqueRule: ValidationRule = {
  name: RULE_NAMES.OPERATIONID_UNIQUE,
  description: 'operationIds must be unique across the entire specification',
  defaultSeverity: 'error',
  category: RULE_CATEGORIES.NAMING,

  async initialize(spec: OpenAPIV3.Document): Promise<void> {
    // Clear previous state
    duplicatesMap.clear();

    const operationIdMap = new Map<string, Array<{ path: string; method: string }>>();

    // Collect all operationIds with their locations
    const operations = extractOperations(spec);
    for (const { path, method, operation } of operations) {
      if (hasOperationId(operation)) {
        const operationId = operation.operationId;
        if (!operationIdMap.has(operationId)) {
          operationIdMap.set(operationId, []);
        }
        operationIdMap.get(operationId)!.push({ path, method });
      }
    }

    // Find duplicates
    for (const [operationId, locations] of operationIdMap.entries()) {
      if (locations.length > 1) {
        duplicatesMap.set(operationId, locations);
      }
    }
  },

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] {
    const violations: RuleViolation[] = [];

    // Skip if no operationId
    if (!hasOperationId(operation)) {
      return violations;
    }

    const operationId = operation.operationId;

    // Check if this operationId is a duplicate
    const duplicateLocations = duplicatesMap.get(operationId);
    if (duplicateLocations && duplicateLocations.length > 1) {
      // Find other locations (excluding current one)
      const otherLocations = duplicateLocations.filter(
        (loc: { path: string; method: string }) =>
          !(loc.path === context.path && loc.method === context.method)
      );

      if (otherLocations.length > 0) {
        const otherLocationsStr = otherLocations
          .map((loc: { path: string; method: string }) =>
            `${loc.method.toUpperCase()} ${loc.path}`)
          .join(', ');

        violations.push({
          rule: RULE_NAMES.OPERATIONID_UNIQUE,
          severity: 'error',
          path: context.path,
          method: context.method,
          message: `Duplicate operationId "${operationId}"`,
          details: `This operationId is also used in: ${otherLocationsStr}`,
          expected: 'Unique operationId',
          actual: `operationId "${operationId}" used ${duplicateLocations.length} times`,
          fix: 'Change operationId to be unique across the entire specification',
          reference: DOCUMENTATION_URLS.MECH_STANDARDS,
          codeExample: `// Make each operationId unique by adding more context
// Current (duplicate):
operationId: ${operationId}

// Suggested alternatives:
// - ${operationId}By${capitalizeFirst(context.path.split('/').pop() || 'Id')}
// - ${operationId}${capitalizeFirst(context.method)}
// - ${operationId}${extractUniqueSuffix(context.path)}`,
        });
      }
    }

    return violations;
  },
};

/**
 * Extract a unique suffix from path
 */
function extractUniqueSuffix(path: string): string {
  const segments = path.split('/').filter(Boolean);
  if (segments.length > 1) {
    return segments
      .slice(-2)
      .map((s) => capitalizeFirst(s.replace(/\{.*?\}/g, '')))
      .join('');
  }
  return 'Resource';
}

/**
 * Capitalize first letter
 */
function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
