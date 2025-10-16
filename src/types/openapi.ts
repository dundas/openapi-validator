/**
 * OpenAPI type exports
 *
 * Re-exports OpenAPI types from openapi-types package for convenience
 * Provides a single import point for OpenAPI 3.x types
 */

import { OpenAPIV3, OpenAPIV3_1 } from 'openapi-types';

/**
 * Primary OpenAPI 3.0.x types
 * These are the main types used throughout the validator
 */
export type OpenAPIDocument = OpenAPIV3.Document;
export type OpenAPIOperation = OpenAPIV3.OperationObject;
export type OpenAPIParameter = OpenAPIV3.ParameterObject;
export type OpenAPIRequestBody = OpenAPIV3.RequestBodyObject;
export type OpenAPIResponse = OpenAPIV3.ResponseObject;
export type OpenAPISchema = OpenAPIV3.SchemaObject;
export type OpenAPIReference = OpenAPIV3.ReferenceObject;
export type OpenAPIPathItem = OpenAPIV3.PathItemObject;
export type OpenAPIComponents = OpenAPIV3.ComponentsObject;
export type OpenAPISecurityScheme = OpenAPIV3.SecuritySchemeObject;
export type OpenAPIServer = OpenAPIV3.ServerObject;
export type OpenAPITag = OpenAPIV3.TagObject;
export type OpenAPIExternalDocs = OpenAPIV3.ExternalDocumentationObject;
export type OpenAPIMediaType = OpenAPIV3.MediaTypeObject;
export type OpenAPIHeader = OpenAPIV3.HeaderObject;
export type OpenAPIExample = OpenAPIV3.ExampleObject;
export type OpenAPILink = OpenAPIV3.LinkObject;
export type OpenAPICallback = OpenAPIV3.CallbackObject;
export type OpenAPIEncoding = OpenAPIV3.EncodingObject;

/**
 * Type guard to check if value is a reference object
 */
export function isReferenceObject(
  value: unknown
): value is OpenAPIV3.ReferenceObject {
  return (
    typeof value === 'object' &&
    value !== null &&
    '$ref' in value
  );
}

/**
 * Type guard to check if value is a schema object (not a reference)
 */
export function isSchemaObject(
  value: OpenAPIV3.ReferenceObject | OpenAPIV3.SchemaObject
): value is OpenAPIV3.SchemaObject {
  return !isReferenceObject(value);
}

/**
 * Type guard to check if value is a parameter object (not a reference)
 */
export function isParameterObject(
  value: OpenAPIV3.ReferenceObject | OpenAPIV3.ParameterObject
): value is OpenAPIV3.ParameterObject {
  return !isReferenceObject(value);
}

/**
 * Type guard to check if value is a request body object (not a reference)
 */
export function isRequestBodyObject(
  value: OpenAPIV3.ReferenceObject | OpenAPIV3.RequestBodyObject
): value is OpenAPIV3.RequestBodyObject {
  return !isReferenceObject(value);
}

/**
 * Type guard to check if value is a response object (not a reference)
 */
export function isResponseObject(
  value: OpenAPIV3.ReferenceObject | OpenAPIV3.ResponseObject
): value is OpenAPIV3.ResponseObject {
  return !isReferenceObject(value);
}

/**
 * Type guard to check if value is a header object (not a reference)
 */
export function isHeaderObject(
  value: OpenAPIV3.ReferenceObject | OpenAPIV3.HeaderObject
): value is OpenAPIV3.HeaderObject {
  return !isReferenceObject(value);
}

/**
 * Re-export the main OpenAPIV3 namespace for advanced usage
 */
export { OpenAPIV3, OpenAPIV3_1 };
