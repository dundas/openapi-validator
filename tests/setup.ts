/**
 * Test setup file
 *
 * Runs before all tests to configure the testing environment
 */

// Set test environment variables
process.env.NODE_ENV = 'test';

// Global test timeout (can be overridden per test)
jest.setTimeout(10000);

// Mock console methods to reduce noise in test output
// Uncomment these if needed for cleaner test output
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
// };

/**
 * Global test utilities
 */

/**
 * Helper to create a minimal valid OpenAPI document
 */
export function createMinimalSpec(): any {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Test API',
      version: '1.0.0',
    },
    paths: {},
  };
}

/**
 * Helper to create a test operation
 */
export function createTestOperation(overrides?: any): any {
  return {
    operationId: 'testOperation',
    summary: 'Test operation',
    description: 'Test operation description',
    responses: {
      '200': {
        description: 'Success',
      },
    },
    ...overrides,
  };
}

/**
 * Helper to load fixture file
 */
export async function loadFixture(name: string): Promise<any> {
  const fs = require('fs/promises');
  const path = require('path');
  const fixturePath = path.join(__dirname, 'fixtures', name);
  const content = await fs.readFile(fixturePath, 'utf-8');
  return JSON.parse(content);
}
