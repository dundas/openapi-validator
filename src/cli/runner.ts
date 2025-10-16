/**
 * Validation Runner
 *
 * Core logic for running validation and handling results
 */

import * as fs from 'fs/promises';
import { ValidatorConfig } from '../types/config';
import { ValidationResult } from '../types';
import { registerBuiltInRules } from '../rules';
import { ruleRegistry } from '../validator/rule-registry';
import { createValidationEngine } from '../validator/validation-engine';
import { formatResult } from '../validator/result-formatter';
import { fetchSpec, loadSpecFromFile } from '../utils/spec-parser';
import { assertValidConfig } from '../utils/type-guards';
import { EXIT_CODES } from '../constants';

interface RunOptions {
  outputPath?: string;
  exitOnError: boolean;
}

/**
 * Run validation and handle output
 */
export async function runValidation(
  config: ValidatorConfig,
  options: RunOptions
): Promise<ValidationResult> {
  // Validate configuration
  assertValidConfig(config);

  // Register built-in rules
  registerBuiltInRules(ruleRegistry);

  // Show progress
  if (config.debug) {
    console.error(`Validating OpenAPI spec for service: ${config.servicePrefix}`);
    console.error(`Source: ${config.specUrl || config.specFile}`);
  }

  // Fetch or load spec
  const spec = config.specUrl
    ? await fetchSpec(config.specUrl, {
        timeout: config.timeout,
        retries: config.retries,
      })
    : await loadSpecFromFile(config.specFile!);

  if (config.debug) {
    console.error(`Spec loaded successfully (OpenAPI ${spec.openapi})`);
    console.error(`Running validation with ${ruleRegistry.count()} rules...`);
  }

  // Create validation engine
  const engine = createValidationEngine(ruleRegistry, config);

  // Run validation
  const result = await engine.validate(spec);

  if (config.debug) {
    console.error(`Validation complete in ${result.metadata.duration}ms`);
    console.error(`Results: ${result.summary.errorCount} errors, ${result.summary.warningCount} warnings, ${result.summary.infoCount} info`);
  }

  // Format result
  const formattedResult = formatResult(result, config);

  // Write output
  if (options.outputPath) {
    await fs.writeFile(options.outputPath, formattedResult, 'utf-8');
    if (config.debug) {
      console.error(`Results written to: ${options.outputPath}`);
    }
  } else {
    // Write to stdout
    console.log(formattedResult);
  }

  // Handle exit codes
  if (options.exitOnError) {
    if (result.errors.length > 0) {
      if (config.debug) {
        console.error(`Exiting with error code ${EXIT_CODES.VALIDATION_FAILED} (errors found)`);
      }
      process.exit(EXIT_CODES.VALIDATION_FAILED);
    }

    if (config.failOnWarning && result.warnings.length > 0) {
      if (config.debug) {
        console.error(`Exiting with error code ${EXIT_CODES.VALIDATION_FAILED} (warnings found with --fail-on-warning)`);
      }
      process.exit(EXIT_CODES.VALIDATION_FAILED);
    }
  }

  return result;
}
