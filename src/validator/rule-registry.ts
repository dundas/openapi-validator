/**
 * Rule Registry
 *
 * Manages registration and retrieval of validation rules
 */

import { ValidationRule } from '../types/validation';
import { ValidatorConfig } from '../types/config';
import { RuleNotFoundError } from '../utils/errors';

/**
 * Registry for managing validation rules
 * Implements singleton pattern for global rule access
 */
export class RuleRegistryImpl {
  private rules: Map<string, ValidationRule> = new Map();

  /**
   * Register a new validation rule
   *
   * @param rule - Validation rule to register
   * @throws Error if rule with same name already exists
   */
  register(rule: ValidationRule): void {
    if (this.rules.has(rule.name)) {
      throw new Error(`Rule with name "${rule.name}" is already registered`);
    }

    this.rules.set(rule.name, rule);
  }

  /**
   * Register multiple rules at once
   *
   * @param rules - Array of validation rules to register
   */
  registerAll(rules: ValidationRule[]): void {
    for (const rule of rules) {
      this.register(rule);
    }
  }

  /**
   * Get a rule by name
   *
   * @param name - Rule name
   * @returns Validation rule or undefined if not found
   */
  get(name: string): ValidationRule | undefined {
    return this.rules.get(name);
  }

  /**
   * Get a rule by name, throwing error if not found
   *
   * @param name - Rule name
   * @returns Validation rule
   * @throws RuleNotFoundError if rule doesn't exist
   */
  getOrThrow(name: string): ValidationRule {
    const rule = this.get(name);
    if (!rule) {
      throw new RuleNotFoundError(name);
    }
    return rule;
  }

  /**
   * Get all registered rules
   *
   * @returns Array of all validation rules
   */
  getAll(): ValidationRule[] {
    return Array.from(this.rules.values());
  }

  /**
   * Check if a rule is registered
   *
   * @param name - Rule name
   * @returns True if rule exists
   */
  has(name: string): boolean {
    return this.rules.has(name);
  }

  /**
   * Get enabled rules based on configuration
   *
   * @param config - Validator configuration
   * @returns Array of enabled validation rules
   */
  getEnabled(config: ValidatorConfig): ValidationRule[] {
    const allRules = this.getAll();
    const { rules: ruleConfig = {} } = config;

    return allRules.filter((rule) => {
      const severity = ruleConfig[rule.name];

      // If not configured, include the rule (default enabled)
      if (severity === undefined) {
        return true;
      }

      // Only exclude if explicitly set to 'off'
      return severity !== 'off';
    });
  }

  /**
   * Get rules filtered by category
   *
   * @param category - Rule category
   * @returns Array of rules in the category
   */
  getByCategory(category: string): ValidationRule[] {
    return this.getAll().filter((rule) => rule.category === category);
  }

  /**
   * Get all rule names
   *
   * @returns Array of rule names
   */
  getRuleNames(): string[] {
    return Array.from(this.rules.keys());
  }

  /**
   * Unregister a rule
   *
   * @param name - Rule name to remove
   * @returns True if rule was removed, false if not found
   */
  unregister(name: string): boolean {
    return this.rules.delete(name);
  }

  /**
   * Clear all registered rules
   */
  clear(): void {
    this.rules.clear();
  }

  /**
   * Get count of registered rules
   *
   * @returns Number of registered rules
   */
  count(): number {
    return this.rules.size;
  }
}

/**
 * Global rule registry instance
 * Singleton pattern for shared access across the application
 */
export const ruleRegistry = new RuleRegistryImpl();

/**
 * Helper function to create a new isolated registry
 * Useful for testing or when you need separate rule sets
 *
 * @returns New rule registry instance
 */
export function createRegistry(): RuleRegistryImpl {
  return new RuleRegistryImpl();
}
