# @dundas/openapi-validator

> OpenAPI specification validator enforcing Mech platform standardization requirements

[![npm version](https://img.shields.io/npm/v/@dundas/openapi-validator.svg)](https://www.npmjs.com/package/@dundas/openapi-validator)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Validates OpenAPI 3.x specifications against Mech platform naming conventions and standards, ensuring consistent API design across microservices.

## Features

✅ **8 Built-in Validation Rules**
- operationId naming convention (`{servicePrefix}{Action}{Resource}`)
- Service prefix validation
- Required fields enforcement
- Unique operationId detection
- Documentation completeness checks
- Deprecated endpoint detection

✅ **Multiple Interfaces**
- CLI for terminal and CI/CD
- Programmatic API for Node.js/TypeScript
- GitHub Actions integration (coming soon)

✅ **Flexible Output**
- Text format with colors
- JSON for tooling integration
- GitHub Actions markdown for PR comments

✅ **Extensible**
- Custom validation rules via plugins
- Configurable severity levels
- Rule-specific options

## Installation

```bash
npm install @dundas/openapi-validator
```

## Quick Start

### CLI Usage

```bash
# Validate OpenAPI spec
mech-validate-openapi validate --prefix queue --file ./openapi.json

# Check in CI/CD (exits with error code on failure)
mech-validate-openapi check --prefix queue --url https://api.example.com/openapi.json

# Generate JSON report
mech-validate-openapi report --prefix queue --file ./openapi.json --format json
```

### Programmatic Usage

```typescript
import { validateFromFile } from '@dundas/openapi-validator';

// Quick validation
const result = await validateFromFile('./openapi.json', 'queue');

console.log(`Valid: ${result.valid}`);
console.log(`Errors: ${result.summary.errorCount}`);
console.log(`Compliance: ${(result.summary.complianceRate * 100).toFixed(1)}%`);
```

See [full documentation](./docs/API.md) for more examples.
