/**
 * Validation Engine
 *
 * Orchestrates validation rule execution and result collection
 */

import { OpenAPIV3 } from 'openapi-types';
import {
  ValidationResult,
  RuleViolation,
  ValidationSummary,
  ValidationMetadata,
} from '../types';
import { ValidatorConfig } from '../types/config';
import {
  ValidationRule,
  ValidationContext,
  RuleExecutionResult,
  ValidationOptions,
} from '../types/validation';
import { RuleRegistryImpl } from './rule-registry';
import { extractOperations, getAllOperationIds } from '../utils/spec-parser';
import { VALIDATOR_VERSION } from '../constants';

/**
 * Validation Engine
 * Executes validation rules against an OpenAPI specification
 */
export class ValidationEngine {
  constructor(
    private registry: RuleRegistryImpl,
    private config: ValidatorConfig
  ) {}

  /**
   * Validate an OpenAPI specification
   *
   * @param spec - OpenAPI document to validate
   * @param options - Validation options
   * @returns Complete validation result
   */
  async validate(
    spec: OpenAPIV3.Document,
    options: ValidationOptions = {}
  ): Promise<ValidationResult> {
    const startTime = Date.now();

    // Get rules to execute
    const rules = this.getRulesToExecute(options);

    // Initialize rules
    await this.initializeRules(rules, spec);

    // Execute rules and collect results
    const ruleResults = await this.executeRules(rules, spec, options);

    // Aggregate results
    const violations = this.aggregateViolations(ruleResults);
    const summary = this.calculateSummary(spec, violations, ruleResults);
    const metadata = this.createMetadata(spec, rules, startTime);

    return {
      valid: violations.errors.length === 0,
      errors: violations.errors,
      warnings: violations.warnings,
      info: violations.info,
      summary,
      metadata,
    };
  }

  /**
   * Get rules to execute based on configuration and options
   */
  private getRulesToExecute(options: ValidationOptions): ValidationRule[] {
    // If specific rules requested, use those
    if (options.rules && options.rules.length > 0) {
      return options.rules
        .map((name) => this.registry.get(name))
        .filter((rule): rule is ValidationRule => rule !== undefined);
    }

    // Otherwise get enabled rules from config
    return this.registry.getEnabled(this.config);
  }

  /**
   * Initialize rules before validation
   */
  private async initializeRules(
    rules: ValidationRule[],
    spec: OpenAPIV3.Document
  ): Promise<void> {
    const initPromises = rules
      .filter((rule) => rule.initialize)
      .map((rule) => rule.initialize!(spec, this.config));

    await Promise.all(initPromises);
  }

  /**
   * Execute all validation rules
   */
  private async executeRules(
    rules: ValidationRule[],
    spec: OpenAPIV3.Document,
    options: ValidationOptions
  ): Promise<RuleExecutionResult[]> {
    const operations = extractOperations(spec);
    const operationIds = getAllOperationIds(spec);
    const results: RuleExecutionResult[] = [];

    for (const rule of rules) {
      const ruleStartTime = Date.now();

      try {
        const violations: RuleViolation[] = [];

        // Execute rule against each operation
        for (const { path, method, operation } of operations) {
          const context: ValidationContext = {
            spec,
            path,
            method,
            config: this.config,
            operationIds,
          };

          const ruleViolations = await rule.validate(operation, context);
          violations.push(...this.applySeverityOverrides(ruleViolations, rule));

          // Fail fast if requested and errors found
          if (options.failFast && ruleViolations.some((v) => v.severity === 'error')) {
            break;
          }
        }

        results.push({
          rule,
          violations,
          duration: Date.now() - ruleStartTime,
          success: true,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        results.push({
          rule,
          violations: [],
          duration: Date.now() - ruleStartTime,
          success: false,
          error: message,
        });

        // Optionally log rule execution errors
        if (this.config.debug) {
          console.error(
            `Rule execution error [${rule.name}]:`,
            error instanceof Error ? error.stack : error
          );
        }
      }

      // Fail fast if requested and rule execution failed
      const lastResult = results[results.length - 1];
      if (options.failFast && lastResult && !lastResult.success) {
        break;
      }
    }

    return results;
  }

  /**
   * Apply severity overrides from configuration
   */
  private applySeverityOverrides(
    violations: RuleViolation[],
    rule: ValidationRule
  ): RuleViolation[] {
    const configuredSeverity = this.config.rules?.[rule.name];

    if (!configuredSeverity || configuredSeverity === 'off') {
      return violations;
    }

    // Override severity if configured
    return violations.map((violation) => ({
      ...violation,
      severity: configuredSeverity as 'error' | 'warning' | 'info',
    }));
  }

  /**
   * Aggregate violations by severity
   */
  private aggregateViolations(results: RuleExecutionResult[]): {
    errors: RuleViolation[];
    warnings: RuleViolation[];
    info: RuleViolation[];
  } {
    const errors: RuleViolation[] = [];
    const warnings: RuleViolation[] = [];
    const info: RuleViolation[] = [];

    for (const result of results) {
      for (const violation of result.violations) {
        switch (violation.severity) {
          case 'error':
            errors.push(violation);
            break;
          case 'warning':
            warnings.push(violation);
            break;
          case 'info':
            info.push(violation);
            break;
        }
      }
    }

    return { errors, warnings, info };
  }

  /**
   * Calculate validation summary
   */
  private calculateSummary(
    spec: OpenAPIV3.Document,
    violations: {
      errors: RuleViolation[];
      warnings: RuleViolation[];
      info: RuleViolation[];
    },
    ruleResults: RuleExecutionResult[]
  ): ValidationSummary {
    const operations = extractOperations(spec);
    const totalOperations = operations.length;

    // Calculate compliant operations (operations with no errors)
    const operationsWithErrors = new Set<string>();
    for (const error of violations.errors) {
      operationsWithErrors.add(`${error.method.toUpperCase()} ${error.path}`);
    }
    const compliantOperations = totalOperations - operationsWithErrors.size;

    // Calculate compliance rate
    const complianceRate = totalOperations > 0 ? compliantOperations / totalOperations : 1.0;

    // Build rule breakdown
    const ruleBreakdown: Record<string, { violationCount: number; severity: 'error' | 'warning' | 'info'; passRate: number }> = {};

    for (const result of ruleResults) {
      const violationCount = result.violations.length;
      const passRate = totalOperations > 0 ? (totalOperations - violationCount) / totalOperations : 1.0;
      const severity = this.config.rules?.[result.rule.name] as 'error' | 'warning' | 'info' || result.rule.defaultSeverity;

      ruleBreakdown[result.rule.name] = {
        violationCount,
        severity,
        passRate,
      };
    }

    return {
      totalOperations,
      compliantOperations,
      complianceRate,
      errorCount: violations.errors.length,
      warningCount: violations.warnings.length,
      infoCount: violations.info.length,
      ruleBreakdown,
    };
  }

  /**
   * Create validation metadata
   */
  private createMetadata(
    spec: OpenAPIV3.Document,
    rules: ValidationRule[],
    startTime: number
  ): ValidationMetadata {
    return {
      validatorVersion: VALIDATOR_VERSION,
      timestamp: new Date().toISOString(),
      servicePrefix: this.config.servicePrefix,
      specSource: this.config.specUrl || this.config.specFile || 'unknown',
      specVersion: spec.openapi,
      duration: Date.now() - startTime,
      enabledRules: rules.map((r) => r.name),
      environment: {
        node: process.version,
        os: process.platform,
        ci: process.env.CI === 'true',
      },
    };
  }
}

/**
 * Create a validation engine instance
 *
 * @param registry - Rule registry
 * @param config - Validator configuration
 * @returns Validation engine instance
 */
export function createValidationEngine(
  registry: RuleRegistryImpl,
  config: ValidatorConfig
): ValidationEngine {
  return new ValidationEngine(registry, config);
}
