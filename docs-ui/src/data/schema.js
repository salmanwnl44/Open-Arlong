/**
 * @typedef {'Layer' | 'Module' | 'Function' | 'Class' | 'Hook' | 'Gateway' | 'Flow'} EntityType
 */

/**
 * Base Schema shared across all OpenClaw documentation entities.
 * @typedef {Object} BaseEntity
 * @property {string} id - Unique identifier (e.g., 'module:core-auth')
 * @property {EntityType} type - Type of the entity
 * @property {string} name - Display name
 * @property {string} description - Brief educational summary
 * @property {string[]} [tags] - Searchable metadata tags
 * @property {string} [sourcePath] - Path to source code in the repository
 * @property {string} [docPath] - Path to the original Markdown documentation file
 */

/**
 * Module Entity Schema (extends BaseEntity)
 * @typedef {Object} ModuleEntity
 * @property {string} id
 * @property {'Module'} type
 * @property {string} name
 * @property {string} description
 * @property {string} layer - The architectural layer this module belongs to
 * @property {string[]} dependencies - IDs of other modules or entities this requires
 * @property {string[]} exports - IDs of functions/classes exposed by this module
 * @property {string} [markdownContent] - HTML rendered or raw Markdown body for deep dives
 */

/**
 * Flow Entity Schema
 * @typedef {Object} FlowEntity
 * @property {string} id
 * @property {'Flow'} type
 * @property {string} name
 * @property {string} description
 * @property {Array<{step: number, entityId: string, action: string}>} sequence - Execution steps
 */

export const SchemaDefinition = "This file serves as the JSDoc schema definition for the application.";
