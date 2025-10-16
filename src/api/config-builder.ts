/**
 * Configuration Builder
 *
 * Fluent API for building validator configuration
 */

import { ValidatorConfig } from '../types/config';
import { ValidationRule } from '../types/validation';

/**
 * Fluent builder for validator configuration
 */
export class ValidatorConfigBuilder {
  private config: Partial<ValidatorConfig> = {};

  /**
   * Set service prefix (required)
   *
   * @param prefix - Service prefix
   */
  withServicePrefix(prefix: string): this {
    this.config.servicePrefix = prefix;
    return this;
  }

  /**
   * Set spec URL
   *
   * @param url - URL to fetch OpenAPI spec from
   */
  withSpecUrl(url: string): this {
    this.config.specUrl = url;
    return this;
  }

  /**
   * Set spec file path
   *
   * @param filePath - Path to local OpenAPI spec file
   */
  withSpecFile(filePath: string): this {
    this.config.specFile = filePath;
    return this;
  }

  /**
   * Set timeout for fetching specs
   *
   * @param ms - Timeout in milliseconds
   */
  withTimeout(ms: number): this {
    this.config.timeout = ms;
    return this;
  }

  /**
   * Set number of retry attempts
   *
   * @param count - Number of retries
   */
  withRetries(count: number): this {
    this.config.retries = count;
    return this;
  }

  /**
   * Set output format
   *
   * @param format - Output format
   */
  withFormat(format: 'text' | 'json' | 'github-actions'): this {
    this.config.format = format;
    return this;
  }

  /**
   * Include code examples in output
   *
   * @param include - Whether to include code examples (default: true)
   */
  withCodeExamples(include: boolean = true): this {
    this.config.includeCodeExamples = include;
    return this;
  }

  /**
   * Fail on warnings
   *
   * @param fail - Whether to fail on warnings (default: true)
   */
  failOnWarning(fail: boolean = true): this {
    this.config.failOnWarning = fail;
    return this;
  }

  /**
   * Enable debug mode
   *
   * @param debug - Whether to enable debug mode (default: true)
   */
  withDebug(debug: boolean = true): this {
    this.config.debug = debug;
    return this;
  }

  /**
   * Configure rule severity
   *
   * @param ruleName - Name of the rule
   * @param severity - Severity level
   */
  withRule(ruleName: string, severity: 'off' | 'info' | 'warning' | 'error'): this {
    if (!this.config.rules) {
      this.config.rules = {};
    }
    this.config.rules[ruleName] = severity;
    return this;
  }

  /**
   * Disable a specific rule
   *
   * @param ruleName - Name of the rule to disable
   */
  disableRule(ruleName: string): this {
    return this.withRule(ruleName, 'off');
  }

  /**
   * Add custom validation rule
   *
   * @param rule - Custom validation rule
   */
  withPlugin(rule: ValidationRule): this {
    if (!this.config.plugins) {
      this.config.plugins = [];
    }
    this.config.plugins.push(rule);
    return this;
  }

  /**
   * Add multiple custom validation rules
   *
   * @param rules - Array of custom validation rules
   */
  withPlugins(rules: ValidationRule[]): this {
    if (!this.config.plugins) {
      this.config.plugins = [];
    }
    this.config.plugins.push(...rules);
    return this;
  }

  /**
   * Build the configuration
   *
   * @returns Validator configuration
   * @throws Error if required fields are missing
   */
  build(): ValidatorConfig {
    if (!this.config.servicePrefix) {
      throw new Error('Service prefix is required. Use withServicePrefix()');
    }

    return {
      servicePrefix: this.config.servicePrefix,
      specUrl: this.config.specUrl,
      specFile: this.config.specFile,
      timeout: this.config.timeout,
      retries: this.config.retries,
      rules: this.config.rules,
      plugins: this.config.plugins,
      format: this.config.format,
      includeCodeExamples: this.config.includeCodeExamples,
      failOnWarning: this.config.failOnWarning,
      debug: this.config.debug,
    };
  }
}

/**
 * Create a new configuration builder
 *
 * @returns Configuration builder instance
 */
export function createConfigBuilder(): ValidatorConfigBuilder {
  return new ValidatorConfigBuilder();
}
