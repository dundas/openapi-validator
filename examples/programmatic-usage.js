/**
 * Programmatic API Usage Examples
 *
 * Shows how to use the validator programmatically in Node.js
 */

const {
  createValidator,
  validateFromFile,
  createConfigBuilder
} = require('../dist');

async function example1_QuickValidation() {
  console.log('\n=== Example 1: Quick Validation ===\n');

  // Quick one-liner validation
  const result = await validateFromFile(
    './tests/fixtures/compliant-spec.json',
    'queue'
  );

  console.log(`Valid: ${result.valid}`);
  console.log(`Errors: ${result.summary.errorCount}`);
  console.log(`Compliance: ${(result.summary.complianceRate * 100).toFixed(1)}%`);
}

async function example2_ValidatorClass() {
  console.log('\n=== Example 2: Validator Class ===\n');

  // Create validator instance
  const validator = createValidator('queue', {
    includeCodeExamples: true,
    debug: false
  });

  // Validate from file
  const result = await validator.validateFromFile(
    './tests/fixtures/non-compliant-spec.json'
  );

  console.log(`Valid: ${result.valid}`);
  console.log(`Total Operations: ${result.summary.totalOperations}`);
  console.log(`Compliant Operations: ${result.summary.compliantOperations}`);

  // Show first error if any
  if (result.errors.length > 0) {
    const error = result.errors[0];
    console.log(`\nFirst Error:`);
    console.log(`  Rule: ${error.rule}`);
    console.log(`  Path: ${error.method.toUpperCase()} ${error.path}`);
    console.log(`  Message: ${error.message}`);
  }
}

async function example3_ConfigBuilder() {
  console.log('\n=== Example 3: Config Builder ===\n');

  // Build configuration fluently
  const { createConfigBuilder } = require('../dist');
  const config = createConfigBuilder()
    .withServicePrefix('queue')
    .withSpecFile('./tests/fixtures/compliant-spec.json')
    .withFormat('json')
    .withCodeExamples(false)
    .disableRule('missing-description')
    .build();

  const { OpenAPIValidator } = require('../dist');
  const validator = new OpenAPIValidator(config);

  const result = await validator.validateFromFile(config.specFile);

  console.log(`Configuration:`);
  console.log(`  Service: ${config.servicePrefix}`);
  console.log(`  Format: ${config.format}`);
  console.log(`\nResult:`);
  console.log(`  Valid: ${result.valid}`);
  console.log(`  Enabled Rules: ${result.metadata.enabledRules.length}`);
}

async function example4_CustomRules() {
  console.log('\n=== Example 4: Custom Rules ===\n');

  // Create custom rule
  const customRule = {
    name: 'custom-tag-required',
    description: 'All operations must have tags',
    defaultSeverity: 'warning',
    category: 'documentation',
    validate(operation) {
      if (!operation.tags || operation.tags.length === 0) {
        return [{
          rule: 'custom-tag-required',
          severity: 'warning',
          path: '/example',
          method: 'get',
          message: 'Operation should have at least one tag',
        }];
      }
      return [];
    }
  };

  const validator = createValidator('queue');
  validator.addRule(customRule);

  console.log(`Total rules: ${validator.getRules().length}`);
  console.log(`Enabled rules: ${validator.getEnabledRules().length}`);
}

// Run examples
(async () => {
  try {
    await example1_QuickValidation();
    await example2_ValidatorClass();
    await example3_ConfigBuilder();
    await example4_CustomRules();
    console.log('\n✅ All examples completed successfully\n');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
})();
