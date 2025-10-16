# API Documentation

Complete API reference for @dundas/openapi-validator

## Table of Contents

- [Quick Start](#quick-start)
- [CLI Commands](#cli-commands)
- [Programmatic API](#programmatic-api)
- [Validation Rules](#validation-rules)
- [Configuration](#configuration)
- [Types](#types)

## Quick Start

### Install

```bash
npm install @dundas/openapi-validator
```

### CLI

```bash
mech-validate-openapi validate --prefix queue --file ./openapi.json
```

### Programmatic

```typescript
import { validateFromFile } from '@dundas/openapi-validator';

const result = await validateFromFile('./openapi.json', 'queue');
```

## CLI Commands

### validate

Validates OpenAPI spec and displays detailed results. Always exits with code 0.

```bash
mech-validate-openapi validate [options]
```

**Options:**
- `-p, --prefix <prefix>` - Service prefix (required)
- `-u, --url <url>` - URL to fetch OpenAPI spec from
- `-f, --file <path>` - Path to local OpenAPI spec file
- `-o, --output <path>` - Output file path (default: stdout)
- `--format <format>` - Output format: text, json, github-actions
- `--timeout <ms>` - Timeout for fetching spec (default: 10000)
- `--retries <n>` - Number of retry attempts (default: 3)
- `--no-code-examples` - Exclude code examples from output
- `--debug` - Enable debug mode

**Example:**
```bash
mech-validate-openapi validate \
  --prefix queue \
  --file ./openapi.json \
  --format json \
  --output ./validation-report.json
```

### check

Validates spec and exits with error code on failure. Perfect for CI/CD.

```bash
mech-validate-openapi check [options]
```

**Additional Options:**
- `--fail-on-warning` - Exit with error code on warnings

**Example:**
```bash
mech-validate-openapi check \
  --prefix queue \
  --url https://api.example.com/openapi.json \
  --fail-on-warning
```

### report

Generates validation report without enforcing errors. Always exits with code 0.

```bash
mech-validate-openapi report [options]
```

**Example:**
```bash
mech-validate-openapi report \
  --prefix queue \
  --file ./openapi.json \
  --format json
```

## Programmatic API

### Quick Functions

#### validateFromUrl()

Validate OpenAPI spec from URL.

```typescript
function validateFromUrl(
  url: string,
  servicePrefix: string,
  options?: Partial<ValidatorConfig>
): Promise<ValidationResult>
```

**Example:**
```typescript
import { validateFromUrl } from '@dundas/openapi-validator';

const result = await validateFromUrl(
  'https://api.example.com/openapi.json',
  'queue',
  {
    timeout: 5000,
    includeCodeExamples: false
  }
);
```

#### validateFromFile()

Validate OpenAPI spec from file.

```typescript
function validateFromFile(
  filePath: string,
  servicePrefix: string,
  options?: Partial<ValidatorConfig>
): Promise<ValidationResult>
```

**Example:**
```typescript
import { validateFromFile } from '@dundas/openapi-validator';

const result = await validateFromFile('./openapi.json', 'queue');
```

#### validateSpec()

Validate OpenAPI spec object.

```typescript
function validateSpec(
  spec: OpenAPIV3.Document,
  servicePrefix: string,
  options?: Partial<ValidatorConfig>
): Promise<ValidationResult>
```

**Example:**
```typescript
import { validateSpec } from '@dundas/openapi-validator';

const openapiDoc = { /* ... */ };
const result = await validateSpec(openapiDoc, 'queue');
```

### Validator Class

#### createValidator()

Create a validator instance with configuration.

```typescript
function createValidator(
  servicePrefix: string,
  options?: Partial<ValidatorConfig>
): OpenAPIValidator
```

**Example:**
```typescript
import { createValidator } from '@dundas/openapi-validator';

const validator = createValidator('queue', {
  timeout: 5000,
  retries: 2,
  includeCodeExamples: true
});
```

#### OpenAPIValidator

Main validator class for programmatic use.

```typescript
class OpenAPIValidator {
  // Validate from different sources
  validateFromUrl(url: string): Promise<ValidationResult>
  validateFromFile(filePath: string): Promise<ValidationResult>
  validateFromString(content: string, source?: string): Promise<ValidationResult>
  validateSpec(spec: OpenAPIV3.Document): Promise<ValidationResult>

  // Manage rules
  addRule(rule: ValidationRule): void
  addRules(rules: ValidationRule[]): void
  getRules(): ValidationRule[]
  getEnabledRules(): ValidationRule[]

  // Configuration
  getConfig(): Readonly<ValidatorConfig>
  updateConfig(updates: Partial<ValidatorConfig>): void
}
```

**Example:**
```typescript
import { OpenAPIValidator } from '@dundas/openapi-validator';

const validator = new OpenAPIValidator({
  servicePrefix: 'queue',
  timeout: 5000
});

// Validate from URL
const result1 = await validator.validateFromUrl('https://...');

// Validate from file
const result2 = await validator.validateFromFile('./spec.json');

// Get configuration
const config = validator.getConfig();

// Get rules
const rules = validator.getRules();
```

### Config Builder

Fluent API for building configuration.

```typescript
class ValidatorConfigBuilder {
  withServicePrefix(prefix: string): this
  withSpecUrl(url: string): this
  withSpecFile(filePath: string): this
  withTimeout(ms: number): this
  withRetries(count: number): this
  withFormat(format: 'text' | 'json' | 'github-actions'): this
  withCodeExamples(include?: boolean): this
  failOnWarning(fail?: boolean): this
  withDebug(debug?: boolean): this
  withRule(ruleName: string, severity: 'off' | 'info' | 'warning' | 'error'): this
  disableRule(ruleName: string): this
  withPlugin(rule: ValidationRule): this
  withPlugins(rules: ValidationRule[]): this
  build(): ValidatorConfig
}
```

**Example:**
```typescript
import { createConfigBuilder, OpenAPIValidator } from '@dundas/openapi-validator';

const config = createConfigBuilder()
  .withServicePrefix('queue')
  .withSpecUrl('https://api.example.com/openapi.json')
  .withFormat('json')
  .withTimeout(5000)
  .disableRule('missing-description')
  .withRule('missing-summary', 'error')
  .failOnWarning(true)
  .build();

const validator = new OpenAPIValidator(config);
const result = await validator.validateFromUrl(config.specUrl!);
```

### Custom Rules

Create custom validation rules.

```typescript
interface ValidationRule {
  name: string;
  description: string;
  defaultSeverity: 'error' | 'warning' | 'info';
  fixable?: boolean;
  category?: string;

  validate(
    operation: OpenAPIV3.OperationObject,
    context: ValidationContext
  ): RuleViolation[] | Promise<RuleViolation[]>;

  initialize?(
    spec: OpenAPIV3.Document,
    config: ValidatorConfig
  ): void | Promise<void>;
}
```

**Example:**
```typescript
import { createValidator, ValidationRule } from '@dundas/openapi-validator';

const customRule: ValidationRule = {
  name: 'custom-tag-required',
  description: 'All operations must have tags',
  defaultSeverity: 'warning',
  category: 'documentation',

  validate(operation, context) {
    if (!operation.tags || operation.tags.length === 0) {
      return [{
        rule: 'custom-tag-required',
        severity: 'warning',
        path: context.path,
        method: context.method,
        message: 'Operation should have at least one tag',
        fix: 'Add tags array to operation'
      }];
    }
    return [];
  }
};

const validator = createValidator('queue');
validator.addRule(customRule);

const result = await validator.validateFromFile('./openapi.json');
```

## Validation Rules

| Rule | Severity | Description |
|------|----------|-------------|
| `service-prefix-valid` | error | Service prefix must be from approved list |
| `operationid-required` | error | All operations must have operationId |
| `operationid-naming-convention` | error | operationId must follow `{prefix}{Action}{Resource}` |
| `operationid-unique` | error | operationIds must be unique across spec |
| `required-fields` | error | POST/PUT/PATCH need requestBody, all need responses |
| `missing-summary` | warning | Operations should have summary |
| `missing-description` | info | Operations should have description |
| `deprecated-endpoint` | warning | Detects deprecated operations |

### Configuring Rules

```typescript
const validator = createValidator('queue', {
  rules: {
    'missing-summary': 'error',      // Upgrade to error
    'missing-description': 'off',    // Disable
    'deprecated-endpoint': 'info'    // Downgrade to info
  }
});
```

## Configuration

### ValidatorConfig

```typescript
interface ValidatorConfig {
  // Required
  servicePrefix: string;

  // Optional input
  specUrl?: string;
  specFile?: string;

  // Fetch options
  timeout?: number;        // Default: 10000ms
  retries?: number;        // Default: 3

  // Rule configuration
  rules?: Partial<Record<string, 'off' | 'info' | 'warning' | 'error'>>;
  plugins?: ValidationRule[];

  // Output options
  format?: 'text' | 'json' | 'github-actions';
  includeCodeExamples?: boolean;
  failOnWarning?: boolean;
  debug?: boolean;
}
```

## Types

### ValidationResult

```typescript
interface ValidationResult {
  valid: boolean;
  errors: RuleViolation[];
  warnings: RuleViolation[];
  info: RuleViolation[];

  summary: ValidationSummary;
  metadata: ValidationMetadata;
}
```

### RuleViolation

```typescript
interface RuleViolation {
  rule: string;
  severity: 'error' | 'warning' | 'info';
  path: string;
  method: string;
  message: string;
  details?: string;
  expected?: string;
  actual?: string;
  fix?: string;
  reference?: string;
  codeExample?: string;
}
```

### ValidationSummary

```typescript
interface ValidationSummary {
  totalOperations: number;
  compliantOperations: number;
  complianceRate: number;        // 0.0 to 1.0
  errorCount: number;
  warningCount: number;
  infoCount: number;
  ruleBreakdown?: Record<string, RuleStats>;
}
```

### ValidationMetadata

```typescript
interface ValidationMetadata {
  validatorVersion: string;
  timestamp: string;
  servicePrefix: string;
  specSource: string;
  specVersion?: string;
  duration?: number;
  enabledRules?: string[];
  environment?: {
    node: string;
    os: string;
    ci?: boolean;
  };
}
```

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | Validation failed |
| 2 | Configuration error |
| 3 | Spec fetch error |
| 4 | Unknown error |
