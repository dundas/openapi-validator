/**
 * Report Command
 *
 * Generates validation report without enforcing errors (dry run mode)
 */

import { ValidatorConfig } from '../../types/config';
import { runValidation } from '../runner';
import { EXIT_CODES } from '../../constants';

interface ReportOptions {
  prefix: string;
  url?: string;
  file?: string;
  output?: string;
  format: 'text' | 'json' | 'github-actions';
  timeout: string;
  retries: string;
  debug: boolean;
}

/**
 * Report command handler
 */
export async function reportCommand(options: ReportOptions): Promise<void> {
  try {
    // Build configuration
    const config: ValidatorConfig = {
      servicePrefix: options.prefix,
      specUrl: options.url,
      specFile: options.file,
      timeout: parseInt(options.timeout, 10),
      retries: parseInt(options.retries, 10),
      format: options.format,
      includeCodeExamples: false, // reports don't include code examples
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
      exitOnError: false, // report never exits with error
    });

    // Always exit successfully for reports
    process.exit(EXIT_CODES.SUCCESS);
  } catch (error) {
    console.error('Report generation error:', error instanceof Error ? error.message : String(error));
    process.exit(EXIT_CODES.UNKNOWN_ERROR);
  }
}
