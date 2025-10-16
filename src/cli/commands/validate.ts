/**
 * Validate Command
 *
 * Validates OpenAPI spec and shows detailed results
 */

import { ValidatorConfig } from '../../types/config';
import { runValidation } from '../runner';
import { EXIT_CODES } from '../../constants';

interface ValidateOptions {
  prefix: string;
  url?: string;
  file?: string;
  output?: string;
  format: 'text' | 'json' | 'github-actions';
  timeout: string;
  retries: string;
  codeExamples: boolean;
  debug: boolean;
}

/**
 * Validate command handler
 */
export async function validateCommand(options: ValidateOptions): Promise<void> {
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
      exitOnError: false, // validate command doesn't exit on error
    });

    // Exit successfully even if validation failed (show results only)
    process.exit(EXIT_CODES.SUCCESS);
  } catch (error) {
    console.error('Validation error:', error instanceof Error ? error.message : String(error));
    process.exit(EXIT_CODES.UNKNOWN_ERROR);
  }
}
