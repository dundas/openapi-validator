/**
 * Check Command
 *
 * Validates OpenAPI spec and exits with error code on failure (CI/CD mode)
 */

import { ValidatorConfig } from '../../types/config';
import { runValidation } from '../runner';
import { EXIT_CODES } from '../../constants';

interface CheckOptions {
  prefix: string;
  url?: string;
  file?: string;
  output?: string;
  format: 'text' | 'json' | 'github-actions';
  timeout: string;
  retries: string;
  failOnWarning: boolean;
  codeExamples: boolean;
  debug: boolean;
}

/**
 * Check command handler
 */
export async function checkCommand(options: CheckOptions): Promise<void> {
  try {
    // Build configuration
    const config: ValidatorConfig = {
      servicePrefix: options.prefix,
      specUrl: options.url,
      specFile: options.file,
      timeout: parseInt(options.timeout, 10),
      retries: parseInt(options.retries, 10),
      format: options.format,
      includeCodeExamples: options.codeExamples,
      failOnWarning: options.failOnWarning,
      debug: options.debug,
    };

    // Validate config
    if (!config.specUrl && !config.specFile) {
      console.error('Error: Either --url or --file must be provided');
      process.exit(EXIT_CODES.CONFIG_ERROR);
    }

    // Run validation
    await runValidation(config, {
      outputPath: options.output,
      exitOnError: true, // check command exits on validation errors
    });

    // If we reach here, validation passed
    process.exit(EXIT_CODES.SUCCESS);
  } catch (error) {
    console.error('Validation error:', error instanceof Error ? error.message : String(error));
    process.exit(EXIT_CODES.UNKNOWN_ERROR);
  }
}
