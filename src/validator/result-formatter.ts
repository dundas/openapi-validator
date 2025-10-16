/**
 * Result Formatter
 *
 * Formats validation results for different output types
 */

import { ValidationResult, RuleViolation } from '../types';
import { ValidatorConfig } from '../types/config';

/**
 * Format validation result as text
 *
 * @param result - Validation result
 * @param config - Validator configuration
 * @returns Formatted text output
 */
export function formatAsText(result: ValidationResult, config: ValidatorConfig): string {
  const lines: string[] = [];

  // Header
  lines.push('═══════════════════════════════════════════════════════════════');
  lines.push('  OpenAPI Validation Report');
  lines.push('═══════════════════════════════════════════════════════════════');
  lines.push('');

  // Summary
  lines.push(`Status: ${result.valid ? '✓ PASSED' : '✗ FAILED'}`);
  lines.push(`Service: ${config.servicePrefix}`);
  lines.push(`Spec: ${result.metadata.specSource}`);
  lines.push(`Validator: v${result.metadata.validatorVersion}`);
  lines.push(`Duration: ${result.metadata.duration}ms`);
  lines.push('');

  // Statistics
  lines.push('Statistics:');
  lines.push(`  Total Operations: ${result.summary.totalOperations}`);
  lines.push(`  Compliant Operations: ${result.summary.compliantOperations}`);
  lines.push(`  Compliance Rate: ${(result.summary.complianceRate * 100).toFixed(1)}%`);
  lines.push('');
  lines.push(`  Errors: ${result.summary.errorCount}`);
  lines.push(`  Warnings: ${result.summary.warningCount}`);
  lines.push(`  Info: ${result.summary.infoCount}`);
  lines.push('');

  // Errors
  if (result.errors.length > 0) {
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('ERRORS:');
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('');
    lines.push(...formatViolations(result.errors, config));
    lines.push('');
  }

  // Warnings
  if (result.warnings.length > 0) {
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('WARNINGS:');
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('');
    lines.push(...formatViolations(result.warnings, config));
    lines.push('');
  }

  // Info
  if (result.info.length > 0 && config.debug) {
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('INFO:');
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('');
    lines.push(...formatViolations(result.info, config));
    lines.push('');
  }

  // Rule breakdown
  if (result.summary.ruleBreakdown) {
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('RULE BREAKDOWN:');
    lines.push('───────────────────────────────────────────────────────────────');
    lines.push('');

    for (const [ruleName, stats] of Object.entries(result.summary.ruleBreakdown)) {
      const icon = stats.violationCount === 0 ? '✓' : '✗';
      const passRate = (stats.passRate * 100).toFixed(1);
      lines.push(`  ${icon} ${ruleName}`);
      lines.push(`    Violations: ${stats.violationCount}`);
      lines.push(`    Pass Rate: ${passRate}%`);
      lines.push(`    Severity: ${stats.severity}`);
      lines.push('');
    }
  }

  lines.push('═══════════════════════════════════════════════════════════════');

  return lines.join('\n');
}

/**
 * Format violations as text
 */
function formatViolations(violations: RuleViolation[], config: ValidatorConfig): string[] {
  const lines: string[] = [];

  for (const violation of violations) {
    const icon = violation.severity === 'error' ? '✗' : violation.severity === 'warning' ? '⚠' : 'ℹ';

    lines.push(`${icon} [${violation.rule}] ${violation.method.toUpperCase()} ${violation.path}`);
    lines.push(`  ${violation.message}`);

    if (violation.details) {
      lines.push(`  Details: ${violation.details}`);
    }

    if (violation.expected) {
      lines.push(`  Expected: ${violation.expected}`);
    }

    if (violation.actual) {
      lines.push(`  Actual: ${violation.actual}`);
    }

    if (violation.fix) {
      lines.push(`  Fix: ${violation.fix}`);
    }

    if (config.includeCodeExamples && violation.codeExample) {
      lines.push('  Example:');
      lines.push(...violation.codeExample.split('\n').map((line) => `    ${line}`));
    }

    if (violation.reference) {
      lines.push(`  Reference: ${violation.reference}`);
    }

    lines.push('');
  }

  return lines;
}

/**
 * Format validation result as JSON
 *
 * @param result - Validation result
 * @param _config - Validator configuration (unused, kept for API consistency)
 * @returns Formatted JSON string
 */
export function formatAsJson(result: ValidationResult, _config: ValidatorConfig): string {
  return JSON.stringify(result, null, 2);
}

/**
 * Format validation result for GitHub Actions
 *
 * @param result - Validation result
 * @param config - Validator configuration
 * @returns GitHub Actions formatted output
 */
export function formatAsGitHubActions(result: ValidationResult, config: ValidatorConfig): string {
  const lines: string[] = [];

  // Summary comment
  lines.push('## OpenAPI Validation Report');
  lines.push('');
  lines.push(`**Status:** ${result.valid ? '✅ Passed' : '❌ Failed'}`);
  lines.push(`**Service:** \`${config.servicePrefix}\``);
  lines.push(`**Compliance Rate:** ${(result.summary.complianceRate * 100).toFixed(1)}%`);
  lines.push('');

  // Statistics table
  lines.push('### Summary');
  lines.push('| Metric | Value |');
  lines.push('|--------|-------|');
  lines.push(`| Total Operations | ${result.summary.totalOperations} |`);
  lines.push(`| Compliant Operations | ${result.summary.compliantOperations} |`);
  lines.push(`| Errors | ${result.summary.errorCount} |`);
  lines.push(`| Warnings | ${result.summary.warningCount} |`);
  lines.push(`| Info | ${result.summary.infoCount} |`);
  lines.push('');

  // Errors
  if (result.errors.length > 0) {
    lines.push('### ❌ Errors');
    lines.push('');
    for (const error of result.errors) {
      lines.push(`- **${error.method.toUpperCase()} ${error.path}**`);
      lines.push(`  - Rule: \`${error.rule}\``);
      lines.push(`  - ${error.message}`);
      if (error.fix) {
        lines.push(`  - 💡 Fix: ${error.fix}`);
      }
      lines.push('');
    }
  }

  // Warnings
  if (result.warnings.length > 0) {
    lines.push('### ⚠️ Warnings');
    lines.push('');
    for (const warning of result.warnings) {
      lines.push(`- **${warning.method.toUpperCase()} ${warning.path}**`);
      lines.push(`  - Rule: \`${warning.rule}\``);
      lines.push(`  - ${warning.message}`);
      if (warning.fix) {
        lines.push(`  - 💡 Fix: ${warning.fix}`);
      }
      lines.push('');
    }
  }

  // Rule breakdown
  if (result.summary.ruleBreakdown) {
    lines.push('### Rule Breakdown');
    lines.push('| Rule | Violations | Pass Rate |');
    lines.push('|------|-----------|-----------|');

    for (const [ruleName, stats] of Object.entries(result.summary.ruleBreakdown)) {
      const passRate = (stats.passRate * 100).toFixed(1);
      const icon = stats.violationCount === 0 ? '✅' : '❌';
      lines.push(`| ${icon} ${ruleName} | ${stats.violationCount} | ${passRate}% |`);
    }
    lines.push('');
  }

  // Metadata
  lines.push('---');
  lines.push(`_Validator v${result.metadata.validatorVersion} • ${new Date(result.metadata.timestamp).toLocaleString()}_`);

  return lines.join('\n');
}

/**
 * Format validation result based on config format
 *
 * @param result - Validation result
 * @param config - Validator configuration
 * @returns Formatted output string
 */
export function formatResult(result: ValidationResult, config: ValidatorConfig): string {
  switch (config.format) {
    case 'json':
      return formatAsJson(result, config);
    case 'github-actions':
      return formatAsGitHubActions(result, config);
    case 'text':
    default:
      return formatAsText(result, config);
  }
}
