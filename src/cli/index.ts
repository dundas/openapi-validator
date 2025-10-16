#!/usr/bin/env node
/**
 * CLI Entry Point
 *
 * Command-line interface for the OpenAPI validator
 */

import { Command } from 'commander';
import { validateCommand } from './commands/validate';
import { checkCommand } from './commands/check';
import { reportCommand } from './commands/report';
import { VALIDATOR_VERSION } from '../constants';

const program = new Command();

program
  .name('mech-validate-openapi')
  .description('OpenAPI specification validator for Mech platform')
  .version(VALIDATOR_VERSION);

// Validate command - validates spec and shows detailed results
program
  .command('validate')
  .description('Validate OpenAPI specification (shows all violations)')
  .requiredOption('-p, --prefix <prefix>', 'Service prefix (e.g., queue, reader, storage)')
  .option('-u, --url <url>', 'URL to fetch OpenAPI spec from')
  .option('-f, --file <path>', 'Path to local OpenAPI spec file')
  .option('-o, --output <path>', 'Output file path (default: stdout)')
  .option('--format <format>', 'Output format: text, json, github-actions', 'text')
  .option('--timeout <ms>', 'Timeout for fetching spec (ms)', '10000')
  .option('--retries <n>', 'Number of retry attempts', '3')
  .option('--no-code-examples', 'Exclude code examples from output')
  .option('--debug', 'Enable debug mode')
  .action(validateCommand);

// Check command - validates spec and exits with error code on failure
program
  .command('check')
  .description('Check OpenAPI specification (CI/CD mode, exits with error code)')
  .requiredOption('-p, --prefix <prefix>', 'Service prefix (e.g., queue, reader, storage)')
  .option('-u, --url <url>', 'URL to fetch OpenAPI spec from')
  .option('-f, --file <path>', 'Path to local OpenAPI spec file')
  .option('-o, --output <path>', 'Output file path (default: stdout)')
  .option('--format <format>', 'Output format: text, json, github-actions', 'text')
  .option('--timeout <ms>', 'Timeout for fetching spec (ms)', '10000')
  .option('--retries <n>', 'Number of retry attempts', '3')
  .option('--fail-on-warning', 'Exit with error code on warnings')
  .option('--no-code-examples', 'Exclude code examples from output')
  .option('--debug', 'Enable debug mode')
  .action(checkCommand);

// Report command - generates report without validation (dry run)
program
  .command('report')
  .description('Generate validation report (dry run, always exits 0)')
  .requiredOption('-p, --prefix <prefix>', 'Service prefix (e.g., queue, reader, storage)')
  .option('-u, --url <url>', 'URL to fetch OpenAPI spec from')
  .option('-f, --file <path>', 'Path to local OpenAPI spec file')
  .option('-o, --output <path>', 'Output file path (default: stdout)')
  .option('--format <format>', 'Output format: text, json, github-actions', 'json')
  .option('--timeout <ms>', 'Timeout for fetching spec (ms)', '10000')
  .option('--retries <n>', 'Number of retry attempts', '3')
  .option('--debug', 'Enable debug mode')
  .action(reportCommand);

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
