/**
 * Programmatic API
 *
 * High-level API for using the validator programmatically
 */

import { OpenAPIV3 } from 'openapi-types';
import { ValidatorConfig } from '../types/config';
import { ValidationResult } from '../types';
import { ValidationRule } from '../types/validation';
import { RuleRegistryImpl, createRegistry } from '../validator/rule-registry';
import { createValidationEngine } from '../validator/validation-engine';
import { registerBuiltInRules } from '../rules';
import { fetchSpec, loadSpecFromFile, parseSpec } from '../utils/spec-parser';
import { assertValidConfig } from '../utils/type-guards';

/**
 * Main validator class for programmatic use
 */
export class OpenAPIValidator {
  private registry: RuleRegistryImpl;
  private config: ValidatorConfig;

  constructor(config: ValidatorConfig) {
    // For programmatic API, specUrl/specFile are optional (provided during validate calls)
    if (!config.servicePrefix) {
      throw new Error('servicePrefix is required in validator configuration');
    }

    this.config = config;
    this.registry = createRegistry();

    // Register built-in rules by default
    registerBuiltInRules(this.registry);
  }

  /**
   * Add a custom validation rule
   *
   * @param rule - Custom validation rule
   */
  addRule(rule: ValidationRule): void {
    this.registry.register(rule);
  }

  /**
   * Add multiple custom validation rules
   *
   * @param rules - Array of custom validation rules
   */
  addRules(rules: ValidationRule[]): void {
    this.registry.registerAll(rules);
  }

  /**
   * Validate OpenAPI spec from URL
   *
   * @param url - URL to fetch spec from
   * @returns Validation result
   */
  async validateFromUrl(url: string): Promise<ValidationResult> {
    const spec = await fetchSpec(url, {
      timeout: this.config.timeout,
      retries: this.config.retries,
    });

    return this.validateSpec(spec);
  }

  /**
   * Validate OpenAPI spec from file
   *
   * @param filePath - Path to spec file
   * @returns Validation result
   */
  async validateFromFile(filePath: string): Promise<ValidationResult> {
    const spec = await loadSpecFromFile(filePath);
    return this.validateSpec(spec);
  }

  /**
   * Validate OpenAPI spec from string (JSON or YAML)
   *
   * @param content - Spec content as string
   * @param source - Source identifier for error messages
   * @returns Validation result
   */
  async validateFromString(content: string, source: string = 'string'): Promise<ValidationResult> {
    const spec = parseSpec(content, source);
    return this.validateSpec(spec);
  }

  /**
   * Validate OpenAPI spec object
   *
   * @param spec - OpenAPI document
   * @returns Validation result
   */
  async validateSpec(spec: OpenAPIV3.Document): Promise<ValidationResult> {
    const engine = createValidationEngine(this.registry, this.config);
    return engine.validate(spec);
  }

  /**
   * Get configuration
   *
   * @returns Current validator configuration
   */
  getConfig(): Readonly<ValidatorConfig> {
    return { ...this.config };
  }

  /**
   * Update configuration
   *
   * @param updates - Partial configuration updates
   */
  updateConfig(updates: Partial<ValidatorConfig>): void {
    this.config = { ...this.config, ...updates };
    assertValidConfig(this.config);
  }

  /**
   * Get registered rules
   *
   * @returns Array of registered validation rules
   */
  getRules(): ValidationRule[] {
    return this.registry.getAll();
  }

  /**
   * Get enabled rules based on configuration
   *
   * @returns Array of enabled validation rules
   */
  getEnabledRules(): ValidationRule[] {
    return this.registry.getEnabled(this.config);
  }
}

/**
 * Create a validator instance with default settings
 *
 * @param servicePrefix - Service prefix (required)
 * @param options - Additional configuration options
 * @returns Validator instance
 */
export function createValidator(
  servicePrefix: string,
  options: Partial<Omit<ValidatorConfig, 'servicePrefix'>> = {}
): OpenAPIValidator {
  return new OpenAPIValidator({
    servicePrefix,
    ...options,
  });
}

/**
 * Quick validation from URL
 * Convenience function for one-off validations
 *
 * @param url - URL to fetch spec from
 * @param servicePrefix - Service prefix
 * @param options - Additional configuration options
 * @returns Validation result
 */
export async function validateFromUrl(
  url: string,
  servicePrefix: string,
  options: Partial<Omit<ValidatorConfig, 'servicePrefix' | 'specUrl'>> = {}
): Promise<ValidationResult> {
  const validator = createValidator(servicePrefix, options);
  return validator.validateFromUrl(url);
}

/**
 * Quick validation from file
 * Convenience function for one-off validations
 *
 * @param filePath - Path to spec file
 * @param servicePrefix - Service prefix
 * @param options - Additional configuration options
 * @returns Validation result
 */
export async function validateFromFile(
  filePath: string,
  servicePrefix: string,
  options: Partial<Omit<ValidatorConfig, 'servicePrefix' | 'specFile'>> = {}
): Promise<ValidationResult> {
  const validator = createValidator(servicePrefix, options);
  return validator.validateFromFile(filePath);
}

/**
 * Quick validation from spec object
 * Convenience function for one-off validations
 *
 * @param spec - OpenAPI document
 * @param servicePrefix - Service prefix
 * @param options - Additional configuration options
 * @returns Validation result
 */
export async function validateSpec(
  spec: OpenAPIV3.Document,
  servicePrefix: string,
  options: Partial<Omit<ValidatorConfig, 'servicePrefix'>> = {}
): Promise<ValidationResult> {
  const validator = createValidator(servicePrefix, options);
  return validator.validateSpec(spec);
}
